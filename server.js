require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'designhub_super_secret_key_2024';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Inicializa a conexão com o Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso requerido.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido ou expirado.' });
    }
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso restrito a administradores.' });
  }
  next();
}

app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
  }

  try {
    // Verifica se já existe usuário com o mesmo username ou email no Supabase
    const { data: users, error: checkError } = await supabase
      .from('users')
      .select('id')
      .or(`username.eq.${username},email.eq.${email}`);

    if (checkError) {
      console.error('Erro ao verificar usuário existente:', checkError);
      return res.status(500).json({ error: 'Erro ao verificar cadastro.' });
    }

    if (users && users.length > 0) {
      return res.status(409).json({ error: 'Usuário ou e-mail já cadastrado.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    // Insere o novo usuário no Supabase
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([{ username, email, password: hashedPassword, role: 'user' }])
      .select('id')
      .single();

    if (insertError) {
      console.error('Erro ao inserir novo usuário:', insertError);
      return res.status(500).json({ error: 'Erro ao criar usuário.' });
    }

    const token = jwt.sign(
      { id: newUser.id, username, email, role: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ message: 'Usuário criado com sucesso!', token, username });
  } catch (err) {
    console.error('Catch error in register:', err);
    res.status(500).json({ error: 'Erro ao criar usuário.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
  }

  try {
    // Busca o usuário no Supabase
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (userError) {
      console.error('Erro ao buscar usuário:', userError);
      return res.status(500).json({ error: 'Erro ao realizar login.' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Usuário ou senha incorretos.' });
    }

    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Usuário ou senha incorretos.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login realizado com sucesso!',
      token,
      username: user.username,
      role: user.role
    });
  } catch (err) {
    console.error('Catch error in login:', err);
    res.status(500).json({ error: 'Erro ao realizar login.' });
  }
});

app.get('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', parseInt(req.params.id))
      .maybeSingle();

    if (error) {
      console.error('Erro ao buscar produto por id:', error);
      return res.status(500).json({ error: 'Erro ao buscar produto.' });
    }

    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
});

app.get('/api/products', authenticateToken, async (req, res) => {
  try {
    const { category } = req.query;
    let query = supabase.from('products').select('*');

    if (category) {
      query = query.eq('category', category).order('name', { ascending: true });
    } else {
      query = query.order('category', { ascending: true }).order('name', { ascending: true });
    }

    const { data: products, error } = await query;

    if (error) {
      console.error('Erro ao buscar produtos:', error);
      return res.status(500).json({ error: 'Erro ao carregar produtos.' });
    }

    res.json(products || []);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
});

app.get('/api/categories', authenticateToken, async (_req, res) => {
  try {
    // Como agrupamentos complexos no Supabase client puro são limitados sem SQL views,
    // buscamos a lista de categorias e preços e calculamos no backend de forma robusta e otimizada.
    const { data: products, error } = await supabase
      .from('products')
      .select('category, price');

    if (error) {
      console.error('Erro ao buscar categorias:', error);
      return res.status(500).json({ error: 'Erro ao carregar categorias.' });
    }

    const categoryMap = {};
    (products || []).forEach(p => {
      const cat = p.category || 'Geral';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, count: 0, min_price: p.price, max_price: p.price };
      }
      categoryMap[cat].count += 1;
      if (p.price < categoryMap[cat].min_price) categoryMap[cat].min_price = p.price;
      if (p.price > categoryMap[cat].max_price) categoryMap[cat].max_price = p.price;
    });

    const rows = Object.values(categoryMap).sort((a, b) => a.category.localeCompare(b.category));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
});

app.post('/api/products', authenticateToken, requireAdmin, async (req, res) => {
  const { name, description, price, category, image_url } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Nome e preço são obrigatórios.' });
  }

  try {
    const { data: newProduct, error } = await supabase
      .from('products')
      .insert([{
        name,
        description: description || '',
        price,
        category: category || 'Geral',
        image_url: image_url || ''
      }])
      .select('*')
      .single();

    if (error) {
      console.error('Erro ao adicionar produto:', error);
      return res.status(500).json({ error: 'Erro ao adicionar produto.' });
    }

    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
});

app.delete('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const { data: product, error: findError } = await supabase
      .from('products')
      .select('id')
      .eq('id', parseInt(id))
      .maybeSingle();

    if (findError) {
      console.error('Erro ao buscar produto para deletar:', findError);
      return res.status(500).json({ error: 'Erro ao deletar produto.' });
    }

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado.' });
    }

    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', parseInt(id));

    if (deleteError) {
      console.error('Erro ao deletar produto do Supabase:', deleteError);
      return res.status(500).json({ error: 'Erro ao deletar produto.' });
    }

    res.json({ message: 'Produto removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Verifica conexão com o Supabase ao iniciar
async function testConnection() {
  const { data, error } = await supabase.from('products').select('id').limit(1);
  if (error) {
    throw error;
  }
  console.log('Successfully connected to Supabase PostgreSQL database.');
}

testConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`DesignHub server running at http://localhost:${PORT}`);
    console.log(`Login with: admin / admin123`);
  });
}).catch(err => {
  console.error('Failed to connect to Supabase:', err.message || err);
  process.exit(1);
});
