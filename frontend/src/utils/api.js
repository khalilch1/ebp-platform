import { MOCK_USER, MOCK_PROFILE, MOCK_PRODUCTS, MOCK_ORDERS } from './mockData';

// ============================================================
// MODE DÉMO — mettre DEMO_MODE = false pour utiliser le vrai backend
// ============================================================
const DEMO_MODE = true;

const delay = (ms = 400) => new Promise(r => setTimeout(r, ms));

// ── Helpers mock ────────────────────────────────────────────

function mockAuth(email, password) {
  if (email === 'demo@societe.fr' && password === 'demo1234') {
    return {
      token: 'demo-token-fictif',
      user: MOCK_USER,
    };
  }
  throw { response: { data: { error: 'Email ou mot de passe incorrect' }, status: 401 } };
}

function mockProducts(params = {}) {
  let list = [...MOCK_PRODUCTS];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(p =>
      p.Designation.toLowerCase().includes(q) ||
      p.Reference.toLowerCase().includes(q)
    );
  }
  if (params.famille) list = list.filter(p => p.Famille === params.famille);
  const page = parseInt(params.page) || 1;
  const limit = parseInt(params.limit) || 24;
  const total = list.length;
  const totalPages = Math.ceil(total / limit);
  const articles = list.slice((page - 1) * limit, page * limit);
  return {
    articles,
    pagination: { total, page, limit, totalPages },
  };
}

function mockFamilles() {
  const counts = {};
  MOCK_PRODUCTS.forEach(p => { counts[p.Famille] = (counts[p.Famille] || 0) + 1; });
  return Object.entries(counts).map(([Famille, nb_articles]) => ({ Famille, nb_articles }));
}

function mockOrders(params = {}) {
  let list = [...MOCK_ORDERS];
  if (params.statut) list = list.filter(o => o.Statut === params.statut);
  const page = parseInt(params.page) || 1;
  const limit = parseInt(params.limit) || list.length;
  const total = list.length;
  const totalPages = Math.ceil(total / limit);
  const commandes = list.slice((page - 1) * limit, page * limit);
  return { commandes, pagination: { total, page, limit, totalPages } };
}

// ── API mock / réel ─────────────────────────────────────────

export const authAPI = {
  login: async (email, password) => {
    if (DEMO_MODE) {
      await delay();
      const data = mockAuth(email, password);
      return { data };
    }
    return realAPI.post('/auth/login', { email, password });
  },
  changePassword: async (currentPassword, newPassword) => {
    if (DEMO_MODE) {
      await delay(600);
      if (currentPassword !== 'demo1234') throw { response: { data: { error: 'Mot de passe actuel incorrect' } } };
      return { data: { message: 'Mot de passe modifié (démo — non persisté)' } };
    }
    return realAPI.post('/auth/change-password', { currentPassword, newPassword });
  },
};

export const productsAPI = {
  getAll: async (params) => {
    if (DEMO_MODE) {
      await delay();
      return { data: mockProducts(params) };
    }
    return realAPI.get('/products', { params });
  },
  getFamilles: async () => {
    if (DEMO_MODE) {
      await delay(200);
      return { data: mockFamilles() };
    }
    return realAPI.get('/products/familles');
  },
  getById: async (id) => {
    if (DEMO_MODE) {
      await delay(200);
      const p = MOCK_PRODUCTS.find(x => x.Id === parseInt(id));
      return { data: p };
    }
    return realAPI.get(`/products/${id}`);
  },
};

export const ordersAPI = {
  getAll: async (params) => {
    if (DEMO_MODE) {
      await delay();
      return { data: mockOrders(params) };
    }
    return realAPI.get('/orders', { params });
  },
  getById: async (id) => {
    if (DEMO_MODE) {
      await delay(200);
      const order = MOCK_ORDERS.find(o => o.Id === parseInt(id));
      if (!order) throw { response: { status: 404 } };
      return { data: order };
    }
    return realAPI.get(`/orders/${id}`);
  },
  create: async (data) => {
    if (DEMO_MODE) {
      await delay(800);
      const newOrder = {
        ...data,
        Id: MOCK_ORDERS.length + 1,
        NumeroCommande: `CMD-DEMO-${Date.now()}`,
        DateCommande: new Date().toISOString(),
        Statut: 'EN_ATTENTE',
        MontantTVA: parseFloat((data.MontantHT * 0.20).toFixed(2)),
        MontantTTC: parseFloat((data.MontantHT * 1.20).toFixed(2)),
      };
      MOCK_ORDERS.unshift(newOrder);
      return { data: { commande: newOrder, fichier: 'demo_order.txt' } };
    }
    return realAPI.post('/orders', data);
  },
};

export const clientAPI = {
  getProfile: async () => {
    if (DEMO_MODE) {
      await delay(300);
      return { data: MOCK_PROFILE };
    }
    return realAPI.get('/client/profile');
  },
};

// ── Client Axios réel (utilisé quand DEMO_MODE = false) ─────
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const realAPI = axios.create({ baseURL: API_BASE, timeout: 15000 });

realAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('ebp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

realAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ebp_token');
      localStorage.removeItem('ebp_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default realAPI;
