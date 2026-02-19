
import React, { useState, useMemo } from 'react';
import { Product, Category, Driver, Shift, Order, Promotion, Campaign, PromoCode, RegisteredUser } from '../types';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { CATEGORIES } from '../constants';

interface AdminDashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  drivers: Driver[];
  setDrivers: React.Dispatch<React.SetStateAction<Driver[]>>;
  shifts: Shift[];
  setShifts: React.Dispatch<React.SetStateAction<Shift[]>>;
  promotions: Promotion[];
  setPromotions: React.Dispatch<React.SetStateAction<Promotion[]>>;
  campaigns: Campaign[];
  setCampaigns: React.Dispatch<React.SetStateAction<Campaign[]>>;
  promoCodes: PromoCode[];
  setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  registeredUsers: RegisteredUser[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  products, setProducts, categories, setCategories, drivers, setDrivers, shifts, setShifts, 
  promotions, setPromotions, campaigns, setCampaigns, promoCodes, setPromoCodes, orders, setOrders,
  registeredUsers
}) => {
  const [adminTab, setAdminTab] = useState<'insights' | 'inventory' | 'logistics' | 'marketing' | 'packing' | 'users'>('insights');
  const [activePackingOrderId, setActivePackingOrderId] = useState<string | null>(null);
  const [packedItems, setPackedItems] = useState<Set<string>>(new Set());
  
  const [inventorySubTab, setInventorySubTab] = useState<'stock' | 'categories'>('stock');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockFilter, setStockFilter] = useState<'all' | 'low'>('all');
  const [logisticsSubTab, setLogisticsSubTab] = useState<'orders' | 'drivers' | 'shifts'>('orders');

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', category: 'Fruit & Veg', price: 0, promo: false, promoPrice: 0, stock: 0, unit: 'Each', sku: '',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400', popularity: 50, rating: 5.0
  });

  const BRAND_COLORS = ['#1a5d2c', '#f39221', '#228b22', '#ff8c00', '#ef4444', '#3b82f6'];

  // --- Insight Data Mocking ---
  const popularProducts = useMemo(() => [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 6), [products]);
  const lowStockItems = useMemo(() => products.filter(p => p.stock < 20), [products]);

  const salesReportData = [
    { name: 'Mon', revenue: 4200, orders: 45 },
    { name: 'Tue', revenue: 3800, orders: 38 },
    { name: 'Wed', revenue: 5100, orders: 52 },
    { name: 'Thu', revenue: 4600, orders: 48 },
    { name: 'Fri', revenue: 7200, orders: 82 },
    { name: 'Sat', revenue: 8900, orders: 95 },
    { name: 'Sun', revenue: 6400, orders: 68 }
  ];

  const rewardUsageData = [
    { name: 'Free Delivery', value: 450 },
    { name: 'R50 Voucher', value: 300 },
    { name: 'R100 Voucher', value: 120 },
    { name: 'Item Rewards', value: 210 }
  ];

  const disputeData = [
    { type: 'Missing', count: 42, refund: 1200 },
    { type: 'Damaged', count: 28, refund: 850 },
    { type: 'Freshness', count: 15, refund: 400 },
    { type: 'Other', count: 10, refund: 200 }
  ];

  const retentionMetrics = [
    { month: 'Jan', returning: 65, new: 35 },
    { month: 'Feb', returning: 68, new: 32 },
    { month: 'Mar', returning: 72, new: 28 },
    { month: 'Apr', returning: 75, new: 25 },
    { month: 'May', returning: 78, new: 22 }
  ];

  const categoryStats = useMemo(() => {
    return CATEGORIES.map(cat => {
      const catProducts = products.filter(p => p.category === cat);
      return {
        name: cat,
        count: catProducts.length,
        totalStock: catProducts.reduce((acc, p) => acc + p.stock, 0),
        lowStock: catProducts.filter(p => p.stock < 20).length
      };
    });
  }, [products]);

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...formData } as Product : p));
    } else {
      const newProduct = { ...formData, id: Math.random().toString(36).substr(2, 9) } as Product;
      setProducts(prev => [newProduct, ...prev]);
    }
    setIsProductModalOpen(false);
  };

  const openProductModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData(product);
    } else {
      setEditingProduct(null);
      setFormData({
        name: '', category: 'Fruit & Veg', price: 0, promo: false, promoPrice: 0, stock: 0, unit: 'Each', sku: `FT-${Math.floor(Math.random()*10000)}`,
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400', popularity: 50, rating: 5.0
      });
    }
    setIsProductModalOpen(true);
  };

  const handlePackingToggle = (uniqueKey: string) => {
    const newPacked = new Set(packedItems);
    if (newPacked.has(uniqueKey)) newPacked.delete(uniqueKey);
    else newPacked.add(uniqueKey);
    setPackedItems(newPacked);
  };

  const completePacking = () => {
    if (!activePackingOrderId) return;
    setOrders(prev => prev.map(o => o.id === activePackingOrderId ? { ...o, status: 'PACKED' } : o));
    setActivePackingOrderId(null);
    setPackedItems(new Set());
    alert("Order marked as PACKED and moved to dispatch queue.");
  };

  const activePackingOrder = orders.find(o => o.id === activePackingOrderId);

  return (
    <div className="p-6 space-y-8 pb-32 md:p-10 lg:p-14 text-black bg-[#f8fafc] min-h-full">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <div>
          <h1 className="text-4xl font-black text-gray-800 uppercase tracking-tighter leading-none">Ops Management</h1>
          <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[4px] mt-2">Central Hub • Analytics Engine</p>
        </div>
        <div className="flex bg-gray-50 p-2 rounded-[24px] border border-gray-100 overflow-x-auto no-scrollbar">
          {(['insights', 'inventory', 'logistics', 'marketing', 'packing', 'users'] as const).map(tab => (
            <button key={tab} onClick={() => setAdminTab(tab)} className={`px-7 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${adminTab === tab ? 'bg-green-700 text-white shadow-xl scale-105' : 'text-gray-400 hover:text-gray-800'}`}>{tab}</button>
          ))}
        </div>
      </header>

      {adminTab === 'insights' && (
        <div className="space-y-10 animate-in fade-in duration-700">
           {/* Top KPIs */}
           <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Weekly Revenue', value: 'R42,850', trend: '+12.5%', color: 'text-green-600', icon: '💰' },
                { label: 'Avg LTV', value: 'R2,450', trend: '+5.2%', color: 'text-blue-600', icon: '💎' },
                { label: 'Retention Rate', value: '78.2%', trend: '+3.1%', color: 'text-purple-600', icon: '🔄' },
                { label: 'Delivery Score', value: '4.85/5', trend: '+0.1', color: 'text-orange-600', icon: '⭐' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                   <div className="flex justify-between items-start">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-[3px]">{stat.label}</p>
                      <span className="text-xl">{stat.icon}</span>
                   </div>
                   <div className="mt-6">
                      <p className="text-3xl font-black text-gray-900 leading-none tracking-tighter">{stat.value}</p>
                      <p className={`text-[10px] font-black mt-2 ${stat.color}`}>{stat.trend} <span className="text-gray-300">vs last cycle</span></p>
                   </div>
                </div>
              ))}
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Sales Reports */}
              <div className="lg:col-span-2 bg-white p-10 rounded-[56px] shadow-sm border border-gray-100">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Sales Performance</h3>
                    <div className="flex space-x-2">
                       <span className="flex items-center text-[10px] font-black text-gray-400 uppercase"><div className="w-2 h-2 bg-green-700 rounded-full mr-2"></div> Revenue</span>
                       <span className="flex items-center text-[10px] font-black text-gray-400 uppercase"><div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div> Orders</span>
                    </div>
                 </div>
                 <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={salesReportData}>
                          <defs>
                             <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#1a5d2c" stopOpacity={0.1}/><stop offset="95%" stopColor="#1a5d2c" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} dy={10} />
                          <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.1)'}} />
                          <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#1a5d2c" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                          <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#f39221" strokeWidth={3} dot={{r: 4}} />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Popular Products */}
              <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100 flex flex-col">
                 <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-8">Popular Products</h3>
                 <div className="space-y-6 flex-1">
                    {popularProducts.map((p, idx) => (
                       <div key={p.id} className="flex items-center justify-between group">
                          <div className="flex items-center space-x-4">
                             <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden border border-gray-100"><img src={p.image} className="w-full h-full object-cover" /></div>
                             <div className="min-w-0">
                                <p className="text-xs font-black text-gray-800 truncate uppercase tracking-tight">{p.name}</p>
                                <p className="text-[9px] font-bold text-gray-400 uppercase">{p.category}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-xs font-black text-green-700">{p.popularity}%</p>
                             <div className="w-12 h-1 bg-gray-100 rounded-full mt-1 overflow-hidden"><div className="h-full bg-green-700 rounded-full" style={{width: `${p.popularity}%`}}></div></div>
                          </div>
                       </div>
                    ))}
                 </div>
                 <button className="w-full mt-10 py-4 bg-gray-50 text-gray-400 text-[9px] font-black uppercase tracking-widest rounded-2xl hover:bg-gray-100 transition-all">View All SKUs</button>
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Rewards Usage */}
              <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100">
                 <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-10">Loyalty Redemption Map</h3>
                 <div className="grid grid-cols-2 items-center">
                    <div className="h-64">
                       <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                             <Pie data={rewardUsageData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {rewardUsageData.map((entry, index) => (
                                   <Cell key={`cell-${index}`} fill={BRAND_COLORS[index % BRAND_COLORS.length]} />
                                ))}
                             </Pie>
                             <Tooltip />
                          </PieChart>
                       </ResponsiveContainer>
                    </div>
                    <div className="space-y-4">
                       {rewardUsageData.map((entry, index) => (
                          <div key={entry.name} className="flex items-center space-x-3">
                             <div className="w-3 h-3 rounded-full" style={{backgroundColor: BRAND_COLORS[index % BRAND_COLORS.length]}}></div>
                             <p className="text-[10px] font-black uppercase text-gray-600 tracking-widest">{entry.name}</p>
                             <p className="text-xs font-black text-gray-900">{entry.value}</p>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Retention & LTV */}
              <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100">
                 <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-10">Shopper Retention</h3>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={retentionMetrics}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <Tooltip cursor={{fill: '#f8fafc'}} />
                          <Legend iconType="circle" wrapperStyle={{fontSize: 10, fontWeight: 900, textTransform: 'uppercase'}} />
                          <Bar dataKey="returning" name="Returning Users" fill="#1a5d2c" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="new" name="First Time" fill="#f39221" radius={[6, 6, 0, 0]} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Delivery Performance */}
              <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100 flex flex-col justify-between">
                 <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-10">Logistics Health</h3>
                 <div className="space-y-8">
                    <div className="flex justify-between items-center">
                       <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Avg Fulfillment</p><p className="text-2xl font-black text-gray-800">22.4 <span className="text-sm">Min</span></p></div>
                       <div className="text-right"><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">On-Time Rate</p><p className="text-2xl font-black text-green-700">98.2%</p></div>
                    </div>
                    <div className="p-6 bg-gray-50 rounded-[32px] border border-gray-100">
                       <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-4 text-center">Top Logistics Hero</p>
                       <div className="flex items-center space-x-4">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed= Sarah Jacobs`} className="w-12 h-12 rounded-2xl bg-white border border-gray-200" />
                          <div>
                             <p className="text-sm font-black text-gray-800">Sarah Jacobs</p>
                             <p className="text-[10px] font-bold text-gray-400">124 Deliveries • 4.9⭐</p>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              {/* Dispute & Refund Trends */}
              <div className="lg:col-span-2 bg-white p-10 rounded-[56px] shadow-sm border border-gray-100">
                 <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-10">Quality Controls (Disputes)</h3>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={disputeData} layout="vertical" margin={{ left: 40 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                          <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <YAxis dataKey="type" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <Tooltip contentStyle={{borderRadius: '20px', border: 'none'}} />
                          <Bar dataKey="count" name="Case Count" fill="#ef4444" radius={[0, 6, 6, 0]} />
                          <Bar dataKey="refund" name="Refund Amount (R)" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>
      )}

      {adminTab === 'inventory' && (
        <div className="space-y-10 animate-in slide-in-from-bottom-6 duration-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm"><p className="text-[10px] font-black text-gray-400 uppercase tracking-[3px]">Total Catalog</p><p className="text-4xl font-black mt-2">{products.length} SKUs</p></div>
            <div onClick={() => setStockFilter(stockFilter === 'low' ? 'all' : 'low')} className={`p-8 rounded-[40px] border-2 transition-all cursor-pointer shadow-sm flex flex-col justify-between ${lowStockItems.length > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'}`}><p className={`text-[10px] font-black uppercase tracking-[3px] ${lowStockItems.length > 0 ? 'text-red-600' : 'text-gray-400'}`}>Low Stock Alerts</p><p className={`text-4xl font-black mt-2 ${lowStockItems.length > 0 ? 'text-red-700' : 'text-gray-800'}`}>{lowStockItems.length} Items</p></div>
            <div className="bg-white p-6 rounded-[40px] border border-gray-100 shadow-sm flex items-center justify-between">
              <button onClick={() => openProductModal()} className="w-full py-6 gradient-green text-white font-black text-[10px] uppercase tracking-widest rounded-3xl shadow-xl transition-all flex flex-col items-center justify-center space-y-2"><span>Add New SKU</span></button>
            </div>
          </div>

          <div className="bg-white rounded-[56px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div className="flex bg-white p-1.5 rounded-[24px] border border-gray-200">
                <button onClick={() => setInventorySubTab('stock')} className={`px-8 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${inventorySubTab === 'stock' ? 'bg-orange-500 text-white shadow-xl scale-105' : 'text-gray-400'}`}>Stock Registry</button>
                <button onClick={() => setInventorySubTab('categories')} className={`px-8 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${inventorySubTab === 'categories' ? 'bg-orange-500 text-white shadow-xl scale-105' : 'text-gray-400'}`}>Taxonomy Hub</button>
              </div>
            </div>
            {inventorySubTab === 'stock' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-[3px] border-b border-gray-100">
                      <th className="px-10 py-6">Product</th><th className="px-10 py-6">SKU</th><th className="px-10 py-6">Pricing</th><th className="px-10 py-6">Inventory</th><th className="px-10 py-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products.filter(p => stockFilter === 'all' || p.stock < 20).map(p => (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors group text-black">
                        <td className="px-10 py-8 flex items-center space-x-5">
                          <img src={p.image} className="w-14 h-14 rounded-2xl object-cover shadow-sm" alt="" />
                          <div><p className="text-base font-black text-gray-800 tracking-tight">{p.name}</p><p className="text-[10px] text-gray-400 font-bold uppercase">{p.category}</p></div>
                        </td>
                        <td className="px-10 py-8 text-xs font-mono text-gray-400 font-bold">{p.sku}</td>
                        <td className="px-10 py-8 font-black">R{p.price.toFixed(2)}</td>
                        <td className="px-10 py-8">
                          <div className="flex items-center space-x-3">
                            <div className="flex-1 h-2 w-24 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full rounded-full transition-all duration-1000 ${p.stock < 20 ? 'bg-red-500' : 'bg-green-600'}`} style={{ width: `${Math.min(100, (p.stock/200)*100)}%` }}></div></div>
                            <span className="text-sm font-black">{p.stock}</span>
                          </div>
                        </td>
                        <td className="px-10 py-8 text-right"><button onClick={() => openProductModal(p)} className="p-3 bg-gray-100 text-gray-400 rounded-xl hover:bg-green-700 hover:text-white transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {inventorySubTab === 'categories' && (
              <div className="p-10">
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {categoryStats.map(stat => (
                      <div key={stat.name} className="bg-gray-50/50 p-8 rounded-[40px] border border-gray-100 group hover:border-green-300 transition-all hover:shadow-xl">
                         <div className="flex justify-between items-start mb-6">
                            <div className="w-14 h-14 gradient-green rounded-[24px] flex items-center justify-center text-white text-2xl shadow-lg">{stat.name.charAt(0)}</div>
                            {stat.lowStock > 0 && <span className="bg-red-100 text-red-600 text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-red-200">Alert</span>}
                         </div>
                         <h3 className="text-2xl font-black text-gray-800 tracking-tighter uppercase">{stat.name}</h3>
                         <div className="mt-6 space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-widest"><span>Stock Levels</span><span className="text-gray-800">{stat.totalStock} Units</span></div>
                            <div className="flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-widest"><span>SKU Density</span><span className="text-gray-800">{stat.count} Items</span></div>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rest of the Tabs (Logistics, Marketing, Packing, Users) - Ensuring they remain functional */}
      {adminTab === 'logistics' && (
        <div className="space-y-10 animate-in fade-in duration-700">
           <div className="flex bg-white p-2 rounded-[28px] shadow-sm border border-gray-100 w-max">
            {['orders', 'drivers', 'shifts'].map(tab => (
              <button key={tab} onClick={() => setLogisticsSubTab(tab as any)} className={`px-7 py-3.5 rounded-[22px] text-[10px] font-black uppercase tracking-widest transition-all ${logisticsSubTab === tab ? 'bg-orange-500 text-white shadow-xl scale-105' : 'text-gray-400 hover:text-gray-800'}`}>{tab}</button>
            ))}
          </div>
          <div className="bg-white rounded-[56px] shadow-sm border border-gray-100 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   {logisticsSubTab === 'drivers' ? (
                      <>
                        <thead>
                           <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-[3px] border-b border-gray-100">
                              <th className="px-10 py-6">Driver</th><th className="px-10 py-6">Vehicle</th><th className="px-10 py-6">Status</th><th className="px-10 py-6 text-right">Rating</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-black">
                           {drivers.map(d => (
                              <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                                 <td className="px-10 py-8 flex items-center space-x-4"><div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden"><img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${d.name}`} alt="" /></div><span className="font-black">{d.name}</span></td>
                                 <td className="px-10 py-8 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{d.vehicle}</td>
                                 <td className="px-10 py-8"><span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest ${d.status === 'AVAILABLE' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>{d.status}</span></td>
                                 <td className="px-10 py-8 text-right font-black text-orange-500">★ {d.rating}</td>
                              </tr>
                           ))}
                        </tbody>
                      </>
                   ) : logisticsSubTab === 'orders' ? (
                      <>
                        <thead>
                           <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-[3px] border-b border-gray-100">
                              <th className="px-10 py-6">Ref ID</th><th className="px-10 py-6">Hub Target</th><th className="px-10 py-6">Status</th><th className="px-10 py-6 text-right">Action</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-black">
                           {orders.map(o => (
                              <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                                 <td className="px-10 py-8 font-black">#{o.id}</td>
                                 <td className="px-10 py-8 text-xs font-bold text-gray-400 uppercase tracking-widest">{o.address.split(',')[0]}</td>
                                 <td className="px-10 py-8"><span className="px-4 py-1.5 rounded-full bg-slate-50 text-slate-500 text-[8px] font-black uppercase tracking-widest">{o.status}</span></td>
                                 <td className="px-10 py-8 text-right"><button className="px-6 py-2.5 bg-gray-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg">Assign</button></td>
                              </tr>
                           ))}
                        </tbody>
                      </>
                   ) : (
                      <>
                        <thead>
                           <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-[3px] border-b border-gray-100">
                              <th className="px-10 py-6">Operator</th><th className="px-10 py-6">Date</th><th className="px-10 py-6">Window</th><th className="px-10 py-6 text-right">Registry</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-black">
                           {shifts.map(s => (
                              <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                                 <td className="px-10 py-8 font-black">{s.driverName}</td>
                                 <td className="px-10 py-8 text-xs font-bold text-gray-400">{s.date}</td>
                                 <td className="px-10 py-8 text-[10px] font-black uppercase tracking-widest">{s.startTime} - {s.endTime}</td>
                                 <td className="px-10 py-8 text-right"><span className="px-4 py-1.5 rounded-full bg-green-50 text-green-700 text-[8px] font-black uppercase tracking-widest">{s.status}</span></td>
                              </tr>
                           ))}
                        </tbody>
                      </>
                   )}
                </table>
             </div>
          </div>
        </div>
      )}

      {adminTab === 'marketing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in duration-700 text-black">
           <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100 flex flex-col">
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-10">Promotion Engine</h2>
              <div className="space-y-5 flex-1">
                 {promotions.map(p => (
                    <div key={p.id} className="p-8 bg-gray-50 rounded-[40px] border border-gray-100 relative group overflow-hidden hover:border-orange-200 transition-all">
                       <div className="absolute top-0 right-0 px-4 py-2 bg-green-600 text-white text-[8px] font-black uppercase tracking-widest rounded-bl-2xl">Active</div>
                       <p className="text-[10px] font-black text-orange-500 uppercase tracking-[3px]">{p.targetCategory || 'Storewide'}</p>
                       <h3 className="text-lg font-black text-gray-800 tracking-tight mt-1">{p.title}</h3>
                       <p className="text-sm text-gray-400 font-bold mt-2">{p.description}</p>
                    </div>
                 ))}
              </div>
           </div>
           <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100">
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-10">Loyalty Tracker</h2>
              <div className="gradient-orange p-10 rounded-[40px] text-white shadow-2xl mb-8">
                 <p className="text-[11px] font-black uppercase tracking-[4px] opacity-70">Points Circulating</p>
                 <p className="text-5xl font-black tracking-tighter">1,245,000</p>
                 <p className="text-[10px] font-bold mt-4">+15,200 issued today</p>
              </div>
              <div className="space-y-6">
                 {[
                    { u: '842', r: 'R50 Coupon', p: '1000', icon: '🎁' },
                    { u: '911', r: 'Free Delivery', p: '500', icon: '🚚' }
                 ].map((red, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                       <div className="flex items-center space-x-4">
                          <span className="text-xl">{red.icon}</span>
                          <div><p className="text-xs font-black">Redeemed by Shopper #{red.u}</p><p className="text-[9px] text-gray-400 font-bold uppercase">{red.r}</p></div>
                       </div>
                       <p className="text-xs font-black text-orange-600">-{red.p} Pts</p>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {adminTab === 'packing' && (
        <div className="space-y-10 animate-in slide-in-from-bottom-6 duration-700 text-black">
           {!activePackingOrderId ? (
              <div className="bg-white rounded-[56px] shadow-sm border border-gray-100 overflow-hidden">
                 <div className="p-10 bg-gray-50/50 flex justify-between items-center">
                    <div><h2 className="text-2xl font-black uppercase tracking-tighter">Picking Hub</h2><p className="text-xs text-gray-400 font-bold uppercase mt-2">Active Fulfillment Orders</p></div>
                    <div className="px-6 py-3 bg-orange-100 text-orange-600 rounded-[22px] text-[10px] font-black uppercase tracking-widest border border-orange-200">{orders.filter(o => o.status === 'PLACED').length} Ready</div>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead>
                          <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-[3px] border-b border-gray-100">
                             <th className="px-10 py-6">Order Ref</th><th className="px-10 py-6">SKU Count</th><th className="px-10 py-6 text-right">Process</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-50">
                          {orders.filter(o => o.status === 'PLACED').map(o => (
                             <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-10 py-8 font-black text-base">#{o.id}</td>
                                <td className="px-10 py-8 text-xs font-black text-gray-600 uppercase tracking-widest">{o.items.length} Units</td>
                                <td className="px-10 py-8 text-right"><button onClick={() => setActivePackingOrderId(o.id)} className="px-8 py-4 gradient-orange text-white rounded-[24px] text-[10px] font-black uppercase tracking-widest shadow-xl">Engage Pick</button></td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
           ) : (
              <div className="bg-white rounded-[56px] shadow-2xl border border-gray-100 flex flex-col min-h-[600px] overflow-hidden animate-in slide-in-from-right duration-500">
                 <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sticky top-0 z-10 backdrop-blur-md">
                    <div className="flex items-center space-x-6">
                       <button onClick={() => setActivePackingOrderId(null)} className="p-4 bg-white rounded-3xl shadow-xl text-gray-400 hover:text-gray-800 border border-gray-100 transition-all"><svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg></button>
                       <div><h2 className="text-2xl font-black uppercase tracking-tighter">Picking Hub: #{activePackingOrderId}</h2><p className="text-[10px] text-gray-400 font-black uppercase tracking-[3px] mt-2">Verified: {packedItems.size} / {activePackingOrder?.items.length}</p></div>
                    </div>
                 </div>
                 <div className="flex-1 p-10 space-y-5 bg-white">
                    {activePackingOrder?.items.map((item, idx) => {
                       const key = `${item.id}-${idx}`;
                       const isPicked = packedItems.has(key);
                       return (
                          <div key={key} onClick={() => handlePackingToggle(key)} className={`p-6 rounded-[40px] border-4 transition-all cursor-pointer flex items-center justify-between group ${isPicked ? 'border-green-600 bg-green-50 shadow-inner' : 'border-gray-50 bg-gray-50/30'}`}>
                             <div className="flex items-center space-x-6">
                                <div className={`w-14 h-14 rounded-3xl border-4 flex items-center justify-center transition-all ${isPicked ? 'bg-green-700 border-green-200 text-white shadow-lg' : 'bg-white border-gray-100 text-transparent'}`}><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg></div>
                                <div><p className={`text-xl font-black transition-all tracking-tight ${isPicked ? 'text-green-800 line-through opacity-40' : 'text-gray-800'}`}>{item.quantity}x {item.name}</p><p className="text-[11px] text-gray-400 font-black uppercase tracking-[3px] mt-1">Section: {item.category}</p></div>
                             </div>
                             <img src={item.image} className={`w-20 h-20 rounded-[24px] object-cover border-4 border-white shadow-xl transition-all ${isPicked ? 'grayscale opacity-30 scale-90' : 'group-hover:scale-110'}`} alt="" />
                          </div>
                       );
                    })}
                 </div>
                 <div className="p-10 bg-gray-50 border-t border-gray-100">
                    <button disabled={packedItems.size < (activePackingOrder?.items.length || 0)} onClick={completePacking} className="w-full py-8 gradient-green text-white rounded-[40px] font-black text-2xl shadow-2xl disabled:opacity-20 disabled:grayscale transition-all uppercase tracking-[5px]">Complete Pick</button>
                 </div>
              </div>
           )}
        </div>
      )}

      {adminTab === 'users' && (
        <div className="bg-white rounded-[56px] shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-6 duration-700 text-black">
           <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div><h2 className="text-2xl font-black uppercase tracking-tighter">Registered Shoppers</h2><p className="text-xs text-gray-400 font-bold uppercase mt-2">Accounts & Loyalty Standing</p></div>
              <div className="px-6 py-3 bg-blue-100 text-blue-600 rounded-[22px] text-[10px] font-black uppercase tracking-widest border border-blue-200">{registeredUsers.length} Users Total</div>
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead>
                    <tr className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-[3px] border-b border-gray-100">
                       <th className="px-10 py-6">Shopper</th><th className="px-10 py-6">Engagement</th><th className="px-10 py-6">Status</th><th className="px-10 py-6 text-right">Points</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-50">
                    {registeredUsers.map(user => (
                       <tr key={user.id} className="hover:bg-gray-50 transition-colors group">
                          <td className="px-10 py-8 flex items-center space-x-4">
                             <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden shadow-sm"><img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="" /></div>
                             <div><p className="text-base font-black tracking-tight">{user.name}</p><p className="text-[9px] text-gray-400 font-bold uppercase">{user.email}</p></div>
                          </td>
                          <td className="px-10 py-8">
                             <p className="text-xs font-black text-gray-800">{user.totalOrders} Orders</p>
                             <p className="text-[10px] text-green-700 font-black">R{user.totalSpend.toLocaleString()} Spent</p>
                          </td>
                          <td className="px-10 py-8"><span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${user.status === 'ACTIVE' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{user.status}</span></td>
                          <td className="px-10 py-8 text-right font-black text-orange-600 text-sm">{user.loyaltyPoints.toLocaleString()}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {isProductModalOpen && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300 text-black">
          <div className="bg-white w-full max-w-2xl rounded-[56px] shadow-2xl p-10 flex flex-col max-h-[90vh] overflow-hidden">
             <div className="flex justify-between items-center mb-10">
                <div><h2 className="text-3xl font-black uppercase tracking-tighter">{editingProduct ? 'Update SKU' : 'New Entry'}</h2><p className="text-[10px] text-gray-400 font-bold uppercase tracking-[4px] mt-1">{editingProduct ? editingProduct.sku : 'Catalog Registry'}</p></div>
                <button onClick={() => setIsProductModalOpen(false)} className="bg-gray-50 p-4 rounded-3xl text-gray-400 hover:text-gray-800 transition-colors"><svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg></button>
             </div>
             <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto pr-4 scrollbar-thin space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Product Designation</label>
                      <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-4 px-6 text-sm font-black outline-none focus:border-green-700 transition-all" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Department</label>
                      <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-4 px-6 text-sm font-black outline-none focus:border-green-700 transition-all appearance-none">
                         {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                   </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Price</label>
                      <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-4 px-6 text-sm font-black outline-none focus:border-green-700" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Stock</label>
                      <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-4 px-6 text-sm font-black outline-none focus:border-green-700" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Unit</label>
                      <input value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-4 px-6 text-sm font-black outline-none focus:border-green-700" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">SKU</label>
                      <input value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-4 px-6 text-sm font-black outline-none focus:border-green-700" />
                   </div>
                </div>
                <div className="pt-10 flex space-x-4 border-t border-gray-50">
                   <button type="submit" className="flex-1 py-7 gradient-green text-white rounded-[32px] font-black text-lg uppercase tracking-[4px] shadow-2xl">Commit SKU</button>
                   <button type="button" onClick={() => setIsProductModalOpen(false)} className="px-10 py-7 bg-gray-100 text-gray-400 rounded-[32px] font-black text-lg uppercase tracking-[4px]">Discard</button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
