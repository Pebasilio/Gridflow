const express = require('express');
const initSqlJs = require('sql.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'designhub_super_secret_key_2024';
const DB_PATH = path.join(__dirname, 'shop.db');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let db;

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      category TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  saveDb();
  seedDatabase();
}

function dbGet(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

function dbAll(sql, params = []) {
  const results = [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function dbRun(sql, params = []) {
  db.run(sql, params);
  saveDb();
  return db;
}

function seedDatabase() {
  const admin = dbGet('SELECT id FROM users WHERE username = ?', ['admin']);
  if (!admin) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    dbRun(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      ['admin', 'admin@gridflow.com', hashedPassword, 'admin']
    );
    console.log('Admin user created: admin / admin123');
  }

  const allProducts = [
    // ── Logo Design ── Logotipos ─────────────────────────────────
    { name: 'Pacote Logo Premium',       description: 'Coleção de 50 logotipos vetoriais modernos e minimalistas para marcas de alto impacto. Inclui versões em cores e preto e branco.',        price: 129.90, category: 'Logo Design',   image_url: 'https://picsum.photos/seed/logo1/400/300' },
    { name: 'Logo Pack Vintage',         description: 'Conjunto de 40 logos em estilo retrô e vintage. Perfeito para bares, cafeterias e marcas com identidade nostálgica. Arquivos AI e EPS.',    price: 149.90, category: 'Logo Design',   image_url: 'https://picsum.photos/seed/logo2/400/300' },
    { name: 'Logos Corporativos Pro',    description: '35 logos de alto padrão para empresas de tecnologia, finanças e consultoria. Inclui versões horizontal, vertical e ícone standalone.',      price: 199.90, category: 'Logo Design',   image_url: 'https://picsum.photos/seed/logo3/400/300' },
    { name: 'Logo Minimalista Set',      description: 'Coleção de 60 logos ultra-minimalistas com traço fino. Tendência atual para marcas premium, moda e lifestyle. SVG editável incluso.',       price:  89.90, category: 'Logo Design',   image_url: 'https://picsum.photos/seed/logo4/400/300' },
    { name: 'Logo Startup Bundle',       description: 'Bundle com 45 logos tech-forward para startups e SaaS. Cada logo inclui variações de cor, ícone e wordmark. Pronto para Figma.',            price: 179.90, category: 'Logo Design',   image_url: 'https://picsum.photos/seed/logo5/400/300' },

    // ── UI Kit ── Kits de Interface ───────────────────────────────
    { name: 'UI Kit Dark Dashboard',     description: 'Kit completo de interface para dashboards com mais de 200 componentes em tema escuro. Compatível com Figma e Adobe XD.',                     price: 249.90, category: 'UI Kit',        image_url: 'https://picsum.photos/seed/ui1/400/300' },
    { name: 'UI Kit E-commerce',         description: '300+ componentes para lojas online: produto, carrinho, checkout, perfil e mais. Design system completo com tokens e auto-layout.',           price: 299.90, category: 'UI Kit',        image_url: 'https://picsum.photos/seed/ui2/400/300' },
    { name: 'UI Kit Mobile Banking',     description: 'Kit de UI para aplicativos financeiros: onboarding, carteira, transações e investimentos. Design clean com foco em acessibilidade.',         price: 349.90, category: 'UI Kit',        image_url: 'https://picsum.photos/seed/ui3/400/300' },
    { name: 'UI Kit SaaS Platform',      description: 'Sistema de design completo para plataformas SaaS. Inclui sidebar, tabelas de dados, modais, formulários e painel de controle.',              price: 279.90, category: 'UI Kit',        image_url: 'https://picsum.photos/seed/ui4/400/300' },
    { name: 'UI Kit Landing Pages',      description: '15 templates de landing page totalmente customizáveis no Figma. Seções de hero, features, preços, depoimentos e CTA prontas.',               price: 199.90, category: 'UI Kit',        image_url: 'https://picsum.photos/seed/ui5/400/300' },

    // ── Icon Pack ── Pacotes de Ícones ────────────────────────────
    { name: 'Icon Pack Minimalista',     description: 'Conjunto de 500 ícones vetoriais em estilo minimalista. Perfeito para apps mobile e web. Formato SVG e PNG inclusos.',                       price:  79.90, category: 'Icon Pack',     image_url: 'https://picsum.photos/seed/icon1/400/300' },
    { name: 'Icon Pack 3D Set',          description: '200 ícones 3D em perspectiva isométrica. Ideal para websites modernos, apresentações e apps que precisam de destaque visual.',               price: 129.90, category: 'Icon Pack',     image_url: 'https://picsum.photos/seed/icon2/400/300' },
    { name: 'Icon Pack Outline Pro',     description: '600 ícones outline de linha fina em 3 espessuras diferentes. Conjunto consistente e escalável para qualquer projeto digital.',               price:  89.90, category: 'Icon Pack',     image_url: 'https://picsum.photos/seed/icon3/400/300' },
    { name: 'Icon Pack Coloridos',       description: '400 ícones duotone e coloridos para tornar interfaces mais vibrantes e acessíveis. Inclui variações de cor e tamanho.',                      price:  99.90, category: 'Icon Pack',     image_url: 'https://picsum.photos/seed/icon4/400/300' },
    { name: 'Icon Pack Finance',         description: '300 ícones especializados para apps financeiros: gráficos, moedas, bancos, carteiras e muito mais. SVG otimizado para web.',                 price:  69.90, category: 'Icon Pack',     image_url: 'https://picsum.photos/seed/icon5/400/300' },

    // ── Branding ── Identidade Visual ────────────────────────────
    { name: 'Template Branding Completo',description: 'Template profissional para apresentação de identidade visual. Inclui mockups, paleta de cores e guia de tipografia.',                        price: 189.90, category: 'Branding',      image_url: 'https://picsum.photos/seed/brand1/400/300' },
    { name: 'Branding Kit Restaurante',  description: 'Identidade visual completa para restaurantes e food service: cardápio, embalagem, uniforme e papelaria. Editável no Illustrator.',           price: 159.90, category: 'Branding',      image_url: 'https://picsum.photos/seed/brand2/400/300' },
    { name: 'Branding Startup Pack',     description: 'Sistema de marca completo para startups: pitch deck, apresentação de investidores, website mockup e kit de mídias sociais.',                 price: 229.90, category: 'Branding',      image_url: 'https://picsum.photos/seed/brand3/400/300' },
    { name: 'Branding Imobiliária',      description: 'Identidade visual premium para imobiliárias e construtoras. Inclui fachada, placa de venda, folder, cartão e apresentação de empreendimento.',price:199.90, category: 'Branding',      image_url: 'https://picsum.photos/seed/brand4/400/300' },
    { name: 'Branding Fitness Studio',   description: 'Kit de marca para academias e studios fitness: identidade, uniformes, banners, stories e material de boas-vindas para alunos.',              price: 169.90, category: 'Branding',      image_url: 'https://picsum.photos/seed/brand5/400/300' },

    // ── Motion Design ── Animações ────────────────────────────────
    { name: 'Motion Graphics Pack',      description: 'Pack com 30 animações prontas para uso em After Effects. Ideal para redes sociais, intros e transições profissionais.',                      price: 299.90, category: 'Motion Design', image_url: 'https://picsum.photos/seed/motion1/400/300' },
    { name: 'Intro Pack YouTube',        description: '20 intros animadas para canais do YouTube em Full HD e 4K. Fácil de customizar no After Effects, sem plugins pagos necessários.',             price: 149.90, category: 'Motion Design', image_url: 'https://picsum.photos/seed/motion2/400/300' },
    { name: 'Lower Thirds Pack',         description: '40 lower thirds profissionais para transmissões ao vivo, podcasts e vídeos. Animações suaves com controle total de cor e tipografia.',       price: 119.90, category: 'Motion Design', image_url: 'https://picsum.photos/seed/motion3/400/300' },
    { name: 'Transitions Bundle',        description: 'Bundle com 60 transições cinematográficas para Premiere e After Effects. Inclui glitch, zoom, wipe, spin e muito mais.',                    price: 189.90, category: 'Motion Design', image_url: 'https://picsum.photos/seed/motion4/400/300' },
    { name: 'Story Animations',          description: '50 templates de stories animados para Instagram e TikTok. Designs modernos com animações de texto, stickers e overlays.',                   price: 139.90, category: 'Motion Design', image_url: 'https://picsum.photos/seed/motion5/400/300' },

    // ── Social Media ── Redes Sociais ────────────────────────────
    { name: 'Social Media Kit 2026',     description: 'Kit completo com templates para Instagram, Facebook e LinkedIn. Mais de 120 layouts editáveis no Canva e Photoshop.',                       price:  99.90, category: 'Social Media',  image_url: 'https://picsum.photos/seed/social1/400/300' },
    { name: 'Instagram Stories Pack',    description: '80 templates de stories para Instagram. Categorias: promoção, lançamento, depoimento, bastidores e muito mais. Editável no Canva.',         price:  79.90, category: 'Social Media',  image_url: 'https://picsum.photos/seed/social2/400/300' },
    { name: 'Feed Grid Templates',       description: 'Kits de feed grid para Instagram com layouts de puzzle, faixa e quadrantes. 10 temas diferentes, totalmente personalizáveis.',               price:  89.90, category: 'Social Media',  image_url: 'https://picsum.photos/seed/social3/400/300' },
    { name: 'LinkedIn Post Pack',        description: '60 templates de posts para LinkedIn com foco em autoridade e engajamento. Formatos carrossel, citação, dados e anúncio de vaga.',            price:  69.90, category: 'Social Media',  image_url: 'https://picsum.photos/seed/social4/400/300' },
    { name: 'Reels Templates',           description: '40 templates de Reels e TikTok com animações de texto, abertura e encerramento. Formato vertical 9:16 editável no CapCut e Premiere.',      price: 109.90, category: 'Social Media',  image_url: 'https://picsum.photos/seed/social5/400/300' },
  ];

  // Insere apenas produtos que ainda não existem (verificado pelo nome)
  let added = 0;
  for (const p of allProducts) {
    const exists = dbGet('SELECT id FROM products WHERE name = ?', [p.name]);
    if (!exists) {
      dbRun(
        'INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
        [p.name, p.description, p.price, p.category, p.image_url]
      );
      added++;
    }
  }
  if (added > 0) console.log(`Seed: ${added} product(s) added.`);
}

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

app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
  }

  const existingUser = dbGet(
    'SELECT id FROM users WHERE username = ? OR email = ?',
    [username, email]
  );

  if (existingUser) {
    return res.status(409).json({ error: 'Usuário ou e-mail já cadastrado.' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  try {
    dbRun(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, 'user']
    );

    const newUser = dbGet('SELECT id FROM users WHERE username = ?', [username]);

    const token = jwt.sign(
      { id: newUser.id, username, email, role: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ message: 'Usuário criado com sucesso!', token, username });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar usuário.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
  }

  const user = dbGet('SELECT * FROM users WHERE username = ?', [username]);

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
});

app.get('/api/products/:id', authenticateToken, (req, res) => {
  const product = dbGet('SELECT * FROM products WHERE id = ?', [parseInt(req.params.id)]);
  if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });
  res.json(product);
});

app.get('/api/products', authenticateToken, (req, res) => {
  const { category } = req.query;
  if (category) {
    const products = dbAll('SELECT * FROM products WHERE category = ? ORDER BY name ASC', [category]);
    return res.json(products);
  }
  const products = dbAll('SELECT * FROM products ORDER BY category ASC, name ASC', []);
  res.json(products);
});

app.get('/api/categories', authenticateToken, (_req, res) => {
  const rows = dbAll(`
    SELECT category, COUNT(*) as count, MIN(price) as min_price, MAX(price) as max_price
    FROM products
    GROUP BY category
    ORDER BY category ASC
  `, []);
  res.json(rows);
});

app.post('/api/products', authenticateToken, requireAdmin, (req, res) => {
  const { name, description, price, category, image_url } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Nome e preço são obrigatórios.' });
  }

  try {
    dbRun(
      'INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description || '', price, category || 'Geral', image_url || '']
    );

    const newProduct = dbGet(
      'SELECT * FROM products ORDER BY id DESC LIMIT 1',
      []
    );

    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao adicionar produto.' });
  }
});

app.delete('/api/products/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  const product = dbGet('SELECT id FROM products WHERE id = ?', [parseInt(id)]);
  if (!product) {
    return res.status(404).json({ error: 'Produto não encontrado.' });
  }

  dbRun('DELETE FROM products WHERE id = ?', [parseInt(id)]);
  res.json({ message: 'Produto removido com sucesso.' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`DesignHub server running at http://localhost:${PORT}`);
    console.log(`Login with: admin / admin123`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
