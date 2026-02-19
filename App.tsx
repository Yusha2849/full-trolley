
import React, { useState, useEffect, useMemo } from 'react';
import { AppRole, Product, CartItem, Order, UserProfile, Category, Driver, Shift, Promotion, Campaign, PromoCode, UserAddress, PaymentMethod, Dispute, DeliverySlot, RegisteredUser } from './types';
import { MOCK_PRODUCTS, CATEGORIES, MIN_ORDER_VALUE, DELIVERY_FEE, MOCK_DRIVERS, MOCK_SHIFTS, MOCK_PROMOTIONS, MOCK_CAMPAIGNS, MOCK_PROMO_CODES } from './constants';
import AdminDashboard from './components/AdminDashboard';
import Gamification from './components/Gamification';
import ProfileSection from './components/ProfileSection';
import AuthScreen from './components/AuthScreen';

const MOCK_SLOTS: DeliverySlot[] = [
  { id: 's1', day: 'Today', timeRange: '14:00 - 16:00', isAvailable: true },
  { id: 's2', day: 'Today', timeRange: '16:00 - 18:00', isAvailable: true },
  { id: 's3', day: 'Today', timeRange: '18:00 - 20:00', isAvailable: false },
  { id: 's4', day: 'Tomorrow', timeRange: '08:00 - 10:00', isAvailable: true },
  { id: 's5', day: 'Tomorrow', timeRange: '10:00 - 12:00', isAvailable: true },
  { id: 's6', day: 'Tomorrow', timeRange: '12:00 - 14:00', isAvailable: true },
];

const MOCK_USERS: RegisteredUser[] = [
  { id: 'u1', name: 'Johannes D.', email: 'johannes@example.com', phone: '071 234 5678', joinDate: '2024-01-10', totalOrders: 14, totalSpend: 4250, loyaltyPoints: 1240, status: 'ACTIVE' },
  { id: 'u2', name: 'Zanele M.', email: 'zanele@webmail.co.za', phone: '082 555 9911', joinDate: '2024-02-15', totalOrders: 8, totalSpend: 2100, loyaltyPoints: 450, status: 'ACTIVE' },
  { id: 'u3', name: 'Peter Smith', email: 'peter.s@gmail.com', phone: '060 111 2233', joinDate: '2023-12-01', totalOrders: 22, totalSpend: 8900, loyaltyPoints: 3100, status: 'ACTIVE' },
];

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<AppRole>(AppRole.CUSTOMER);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(CATEGORIES.map(c => ({ id: c, name: c, itemCount: MOCK_PRODUCTS.filter(p => p.category === c).length })));
  const [drivers, setDrivers] = useState<Driver[]>(MOCK_DRIVERS);
  const [shifts, setShifts] = useState<Shift[]>(MOCK_SHIFTS);
  const [promotions, setPromotions] = useState<Promotion[]>(MOCK_PROMOTIONS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(MOCK_CAMPAIGNS);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(MOCK_PROMO_CODES);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(MOCK_USERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState<Order | null>(null);

  // New location state
  const [isAddingNewLocation, setIsAddingNewLocation] = useState(false);
  const [newLocLabel, setNewLocLabel] = useState('');
  const [newLocAddr, setNewLocAddr] = useState('');

  const [user, setUser] = useState<UserProfile>({
    name: 'Johannes D.',
    email: 'johannes@example.com',
    phone: '071 234 5678',
    points: 1240,
    subscription: 'NONE',
    addresses: [
      { id: '1', label: 'Home', address: '123 Melrose Arch, Johannesburg' },
      { id: '2', label: 'Office', address: 'Sandton City Towers, Suite 500, Sandton' }
    ],
    defaultAddressId: '1',
    loyaltyCardNumber: '5004 1234 5678 9101',
    communicationPreferences: { push: true, sms: false, email: true }
  });
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const handleAuthComplete = (name: string, email: string) => {
    setUser(prev => ({ ...prev, name, email }));
    setRegisteredUsers(prev => {
      if (prev.some(u => u.email === email)) return prev;
      const newUser: RegisteredUser = {
        id: Math.random().toString(36).substr(2, 6).toUpperCase(),
        name, email, phone: '000 000 0000', joinDate: new Date().toISOString().split('T')[0],
        totalOrders: 0, totalSpend: 0, loyaltyPoints: 0, status: 'ACTIVE'
      };
      return [newUser, ...prev];
    });
    setIsAuthenticated(true);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setOrders(prev => prev.map(order => {
        if (order.status === 'DELIVERED') return order;
        let newStatus = order.status;
        const now = Date.now();
        const orderTime = new Date(order.date).getTime();
        const elapsed = (now - orderTime) / 1000;
        
        if (order.status === 'PLACED' && elapsed > 20) newStatus = 'PACKED';
        else if (order.status === 'PACKED' && elapsed > 60) newStatus = 'OUT_FOR_DELIVERY';
        else if (order.status === 'OUT_FOR_DELIVERY' && elapsed > 120) newStatus = 'DELIVERED';
        
        return { ...order, status: newStatus };
      }));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const cartSubtotal = useMemo(() => cart.reduce((acc, item) => acc + (item.promoPrice || item.price) * item.quantity, 0), [cart]);
  const deliveryFee = useMemo(() => (user.subscription === 'UNLIMITED' ? 0 : DELIVERY_FEE), [user.subscription]);
  const cartTotal = Math.max(0, cartSubtotal + deliveryFee);
  const currentAddressObj = useMemo(() => user.addresses.find(a => a.id === user.defaultAddressId) || user.addresses[0], [user.addresses, user.defaultAddressId]);

  const promoProducts = useMemo(() => products.filter(p => p.promo), [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || 
                              (selectedCategory === 'Specials' ? p.promo : p.category === selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const getProductQuantityInCart = (productId: string) => {
    return cart.find(item => item.id === productId)?.quantity || 0;
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const placeOrder = () => {
    if (cartSubtotal < MIN_ORDER_VALUE || !selectedSlotId) return;
    const slot = MOCK_SLOTS.find(s => s.id === selectedSlotId);
    const assignedDriver = MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)];
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      status: 'PLACED',
      items: [...cart],
      subtotal: cartSubtotal,
      discount: 0,
      deliveryFee: deliveryFee,
      total: cartTotal,
      date: new Date().toISOString(),
      address: currentAddressObj.address,
      paymentMethod: 'CARD',
      selectedSlot: slot,
      driver: assignedDriver,
      estimatedArrival: '14:45'
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    setSelectedSlotId(null);
    setShowConfirmation(newOrder);
  };

  const handleReorder = (items: CartItem[]) => {
    setCart(prev => {
      const newCart = [...prev];
      items.forEach(item => {
        const existingIndex = newCart.findIndex(i => i.id === item.id);
        if (existingIndex > -1) {
          newCart[existingIndex] = {
            ...newCart[existingIndex],
            quantity: newCart[existingIndex].quantity + item.quantity
          };
        } else {
          newCart.push({ ...item });
        }
      });
      return newCart;
    });
    setActiveTab('trolley');
  };

  const handleCreateDispute = (dispute: Dispute) => {
    setDisputes(prev => [dispute, ...prev]);
  };

  const handleDownloadPDF = () => {
    alert("Downloading Full Trolley Weekly Specials PDF catalogue...");
  };

  const handleAddNewLocation = () => {
    if (!newLocLabel || !newLocAddr) return;
    const newAddress: UserAddress = {
      id: Math.random().toString(36).substr(2, 9),
      label: newLocLabel,
      address: newLocAddr
    };
    setUser(prev => ({
      ...prev,
      addresses: [...prev.addresses, newAddress],
      defaultAddressId: newAddress.id
    }));
    setNewLocLabel('');
    setNewLocAddr('');
    setIsAddingNewLocation(false);
    setShowLocationDropdown(false);
  };

  const renderHeader = () => (
    <div className="gradient-green pt-5 pb-6 px-6 rounded-b-[32px] text-white shadow-xl relative z-[100] md:hidden flex-shrink-0">
      <div className="flex justify-between items-center mb-4">
        <div className="flex-1 flex items-center space-x-2">
          <div className="w-10 h-10 gradient-orange rounded-xl flex items-center justify-center text-white shadow-lg animate-trolley border border-white/20 flex-shrink-0">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
          </div>
          <h1 className="text-lg font-black tracking-tighter uppercase leading-none truncate">Full Trolley</h1>
        </div>
        <div className="flex items-center">
          <select value={role} onChange={(e) => setRole(e.target.value as AppRole)} className="bg-white/10 text-[8px] font-black border border-white/20 rounded-xl px-3 py-1.5 outline-none backdrop-blur-md text-white uppercase tracking-widest shadow-md">
            <option value={AppRole.CUSTOMER} className="text-black">SHOPPER</option>
            <option value={AppRole.ADMIN} className="text-black">ADMIN</option>
          </select>
        </div>
      </div>
      <button onClick={() => setShowLocationDropdown(!showLocationDropdown)} className="flex items-center space-x-2 bg-white/15 backdrop-blur-md px-4 py-2.5 rounded-xl text-[9px] text-white border border-white/20 active:scale-95 transition-all shadow-md w-full text-left">
        <svg className="w-3.5 h-3.5 text-orange-300 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
        <span className="font-black truncate flex-1">{currentAddressObj.label}: {currentAddressObj.address.split(',')[0]}</span>
        <svg className="w-2.5 h-2.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
      </button>

      {/* Location Dropdown Overlay */}
      {showLocationDropdown && (
        <div className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm flex flex-col justify-start pt-24 px-6 animate-in fade-in duration-200">
           <div className="bg-white rounded-[32px] shadow-2xl p-6 text-black flex flex-col max-h-[70vh] overflow-hidden animate-in slide-in-from-top-4 duration-300">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Select Hub</h3>
                 <button onClick={() => setShowLocationDropdown(false)} className="text-gray-400 p-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>
              
              <div className="overflow-y-auto space-y-3 flex-1 no-scrollbar">
                 {user.addresses.map(addr => (
                   <button 
                    key={addr.id} 
                    onClick={() => { setUser(p => ({...p, defaultAddressId: addr.id})); setShowLocationDropdown(false); }} 
                    className={`w-full p-5 rounded-[24px] border-2 transition-all text-left flex items-center justify-between ${user.defaultAddressId === addr.id ? 'border-green-600 bg-green-50' : 'border-gray-50 bg-gray-50/50'}`}
                   >
                     <div className="truncate pr-4">
                        <p className="text-[10px] font-black text-gray-800 uppercase tracking-tight">{addr.label}</p>
                        <p className="text-[10px] text-gray-400 font-bold truncate mt-1">{addr.address}</p>
                     </div>
                     {user.defaultAddressId === addr.id && <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center text-white"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg></div>}
                   </button>
                 ))}

                 {isAddingNewLocation ? (
                   <div className="p-5 bg-gray-50 rounded-[24px] border-2 border-orange-200 space-y-3 animate-in zoom-in-95 duration-200">
                      <input value={newLocLabel} onChange={e => setNewLocLabel(e.target.value)} placeholder="Label (e.g. Gym)" className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-orange-200" />
                      <input value={newLocAddr} onChange={e => setNewLocAddr(e.target.value)} placeholder="Full Address" className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-[10px] font-bold outline-none focus:ring-2 focus:ring-orange-200" />
                      <div className="flex space-x-2">
                        <button onClick={handleAddNewLocation} className="flex-1 py-3 gradient-orange text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md">Add Spot</button>
                        <button onClick={() => setIsAddingNewLocation(false)} className="px-4 py-3 bg-white text-gray-400 rounded-xl text-[9px] font-black uppercase border border-gray-100">Cancel</button>
                      </div>
                   </div>
                 ) : (
                   <button onClick={() => setIsAddingNewLocation(true)} className="w-full py-4 border-2 border-dashed border-orange-300 rounded-[24px] text-orange-600 text-[10px] font-black uppercase tracking-widest flex items-center justify-center space-x-2 hover:bg-orange-50 transition-colors">
                      <span>+ Add New Spot</span>
                   </button>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );

  const renderHome = () => (
    <div className="p-6 space-y-10 pb-32">
      {orders.filter(o => o.status !== 'DELIVERED').length > 0 && (
        <section className="animate-in slide-in-from-top-6 duration-700 relative z-50">
          <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[3px] mb-4 px-3">Live Order Updates</h2>
          <div className="space-y-4">
            {orders.filter(o => o.status !== 'DELIVERED').map(o => (
              <button key={o.id} onClick={() => setTrackingOrderId(o.id)} className="w-full bg-white border border-green-100 rounded-[32px] p-5 flex items-center justify-between shadow-xl hover:shadow-2xl transition-all active:scale-[0.98] text-left">
                <div className="flex items-center space-x-4">
                  <div className={`w-14 h-14 rounded-3xl flex items-center justify-center text-white ${o.status === 'PLACED' ? 'bg-orange-500' : 'bg-green-700 shadow-inner'}`}>
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-800 uppercase tracking-tight">Order #{o.id}</p>
                    <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${o.status === 'PLACED' ? 'text-orange-500' : 'text-green-700'}`}>{o.status.replace(/_/g, ' ')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Arrival</p>
                  <p className="text-sm font-black text-gray-800">{o.estimatedArrival || 'Soon'}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="bg-white p-8 rounded-[48px] shadow-sm border border-gray-100 overflow-hidden relative">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">Weekly Specials</h2>
            <button onClick={handleDownloadPDF} className="flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-xl transition-all border border-gray-200 group active:scale-95">
              <svg className="w-4 h-4 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              <span className="text-[8px] font-black uppercase tracking-widest text-gray-600">PDF Catalogue</span>
            </button>
          </div>
          <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-8">Unbeatable value, fresh delivery</p>
          <div className="flex overflow-x-auto no-scrollbar space-x-5 pb-4 px-1">
             {promoProducts.map(p => {
               const qty = getProductQuantityInCart(p.id);
               return (
                 <div key={p.id} onClick={() => setSelectedProduct(p)} className="flex-shrink-0 w-44 bg-gray-50 p-4 rounded-[32px] border border-gray-100 group cursor-pointer hover:shadow-xl transition-all">
                    <div className="aspect-square rounded-2xl overflow-hidden mb-3 bg-white">
                      <img src={p.image} className="w-full h-full object-cover" alt="" />
                    </div>
                    <h4 className="text-xs font-black text-gray-800 truncate mb-1">{p.name}</h4>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[9px] text-gray-400 line-through font-bold">R{p.price.toFixed(2)}</p>
                        <p className="text-sm font-black text-red-600">R{p.promoPrice?.toFixed(2)}</p>
                      </div>
                      <div className="relative">
                        <button onClick={(e) => { e.stopPropagation(); addToCart(p); }} className="w-8 h-8 bg-green-700 text-white rounded-xl flex items-center justify-center font-black transition-all active:scale-90">+</button>
                        {qty > 0 && <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white shadow-md animate-in zoom-in duration-300">{qty}</span>}
                      </div>
                    </div>
                 </div>
               );
             })}
          </div>
        </div>
      </section>

      <section>
        <div className="flex justify-between items-end mb-6 px-3">
          <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase leading-none">Fresh Market</h2>
          <button onClick={() => setActiveTab('search')} className="text-[10px] font-black text-green-700 uppercase tracking-widest underline">View All</button>
        </div>
        <div className="grid grid-cols-2 gap-5">
          {products.filter(p => !p.promo).slice(0, 4).map(p => {
            const qty = getProductQuantityInCart(p.id);
            return (
              <div key={p.id} onClick={() => setSelectedProduct(p)} className="bg-white rounded-[40px] p-5 shadow-sm border border-gray-100 relative group cursor-pointer hover:shadow-2xl transition-all active:scale-95">
                 <div className="aspect-square rounded-3xl overflow-hidden mb-4 bg-gray-50">
                   <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={p.name} />
                 </div>
                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{p.category}</p>
                 <h3 className="text-sm font-black text-gray-800 truncate leading-tight">{p.name}</h3>
                 <div className="flex justify-between items-center mt-3">
                    <p className="text-base font-black text-gray-900">R{(p.promoPrice || p.price).toFixed(2)}</p>
                    <div className="relative">
                      <button onClick={(e) => { e.stopPropagation(); addToCart(p); }} className="w-10 h-10 bg-green-700 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-green-600 active:scale-90 transition-all font-black text-lg">+</button>
                      {qty > 0 && <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xl animate-in zoom-in duration-300">{qty}</span>}
                    </div>
                 </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );

  const renderTrolley = () => (
    <div className="flex flex-col h-full bg-[#f8fafc] text-black">
      <div className="px-6 pt-10 mb-6 flex-shrink-0">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">My Trolley</h2>
        <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[4px] mt-2">Checking fresh inventory...</p>
      </div>
      {cart.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="py-24 text-center bg-white w-full rounded-[48px] border-2 border-dashed border-gray-100 flex flex-col items-center shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-200">
              <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
            </div>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Your trolley is empty</p>
            <button onClick={() => setActiveTab('home')} className="mt-6 text-green-700 font-black text-[10px] uppercase tracking-widest border-2 border-green-700 px-8 py-3 rounded-2xl">Browse Marketplace</button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto no-scrollbar px-6 pb-32">
          <div className="space-y-4 mb-8">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[3px] ml-2">Selected Items</h3>
            {cart.map(item => (
              <div key={item.id} className="bg-white p-5 rounded-[32px] shadow-sm border border-gray-50 flex items-center space-x-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100">
                  <img src={item.image} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-black text-gray-800 uppercase tracking-tight truncate">{item.name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">R{(item.promoPrice || item.price).toFixed(2)} • {item.unit}</p>
                </div>
                <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-xl border border-gray-100">
                  <button onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 flex items-center justify-center font-black">-</button>
                  <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 flex items-center justify-center font-black text-green-700">+</button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-8 rounded-[48px] border border-gray-100 space-y-6 shadow-sm mb-8">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[3px]">Delivery Slot</h3>
            <div className="grid grid-cols-2 gap-3">
              {MOCK_SLOTS.map(slot => (
                <button key={slot.id} disabled={!slot.isAvailable} onClick={() => setSelectedSlotId(slot.id)} className={`p-4 rounded-[24px] border-2 transition-all text-left ${selectedSlotId === slot.id ? 'border-green-600 bg-green-50' : 'border-gray-50 bg-gray-50/50'} ${!slot.isAvailable ? 'opacity-20 grayscale cursor-not-allowed' : ''}`}>
                  <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">{slot.day}</p>
                  <p className="text-[10px] font-black text-gray-800">{slot.timeRange}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-900 p-8 rounded-[48px] text-white shadow-2xl space-y-5">
            <div className="flex justify-between items-center text-[11px] font-black uppercase tracking-widest text-gray-400"><span>Subtotal</span><span>R{cartSubtotal.toFixed(2)}</span></div>
            <div className="flex justify-between items-center text-[11px] font-black uppercase tracking-widest text-gray-400"><span>Delivery Fee</span><span>R{deliveryFee.toFixed(2)}</span></div>
            <div className="pt-6 border-t border-white/10 flex justify-between items-end">
               <div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-green-400 mb-1">Total Pay</p>
                 <p className="text-4xl font-black tracking-tighter">R{cartTotal.toFixed(2)}</p>
               </div>
               <button 
                 onClick={placeOrder} 
                 disabled={cartSubtotal < MIN_ORDER_VALUE || !selectedSlotId} 
                 className={`px-10 py-5 rounded-[24px] font-black text-sm uppercase shadow-xl transition-all tracking-[2px] ${cartSubtotal < MIN_ORDER_VALUE || !selectedSlotId ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'gradient-orange text-white active:scale-95'}`}
               >
                 Confirm Order
               </button>
            </div>
            {cartSubtotal < MIN_ORDER_VALUE && <p className="text-[8px] text-red-400 font-bold text-center">Minimum order R{MIN_ORDER_VALUE.toFixed(2)} required</p>}
          </div>
        </div>
      )}
    </div>
  );

  const renderSearch = () => (
    <div className="h-full flex flex-col bg-[#f8fafc] text-black">
      <div className="bg-white p-6 space-y-6 border-b border-gray-100 flex-shrink-0">
        <div className="relative group">
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search groceries..." className="w-full bg-gray-50 border-2 border-transparent focus:border-green-100 rounded-[32px] py-5 px-14 text-sm font-black transition-all shadow-sm outline-none" />
          <svg className="w-6 h-6 absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-green-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
        <div className="flex overflow-x-auto no-scrollbar space-x-3 px-1">
          {['All', 'Specials', ...CATEGORIES].map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-6 py-3 rounded-2xl whitespace-nowrap text-[9px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat ? 'bg-green-700 text-white shadow-lg' : 'bg-gray-50 text-gray-400 border border-gray-100'}`}>
              {cat === 'Specials' ? '🔥 Specials' : cat}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 no-scrollbar pb-32">
        <div className="grid grid-cols-2 gap-5">
          {filteredProducts.map(p => {
            const qty = getProductQuantityInCart(p.id);
            return (
              <div key={p.id} onClick={() => setSelectedProduct(p)} className={`bg-white rounded-[40px] p-5 shadow-sm border relative group cursor-pointer hover:shadow-2xl transition-all active:scale-95 ${p.promo ? 'border-red-50 bg-red-50/10' : 'border-gray-100'}`}>
                 <div className="aspect-square rounded-3xl overflow-hidden mb-4 bg-gray-50">
                   <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={p.name} />
                 </div>
                 {p.promo && <div className="absolute top-7 left-7 bg-red-600 text-white px-3 py-1.5 rounded-xl text-[7px] font-black uppercase tracking-widest shadow-lg z-10">🔥 Special</div>}
                 <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{p.category}</p>
                 <h3 className="text-xs font-black text-gray-800 truncate leading-tight mt-1">{p.name}</h3>
                 <div className="flex justify-between items-center mt-3">
                    <div>
                      {p.promo && <p className="text-[8px] text-gray-400 line-through font-bold">R{p.price.toFixed(2)}</p>}
                      <p className={`text-base font-black ${p.promo ? 'text-red-600' : 'text-gray-900'}`}>R{(p.promoPrice || p.price).toFixed(2)}</p>
                    </div>
                    <div className="relative">
                      <button onClick={(e) => { e.stopPropagation(); addToCart(p); }} className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg font-black text-lg transition-all active:scale-90 ${p.promo ? 'bg-orange-500 text-white' : 'bg-green-700 text-white'}`}>+</button>
                      {qty > 0 && <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xl animate-in zoom-in duration-300">{qty}</span>}
                    </div>
                 </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderNavbar = () => (
<div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-2xl border-t border-gray-100 px-8 pt-5 flex justify-between items-center z-[80] md:hidden" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>       {[
         { id: 'home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Home' },
         { id: 'search', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z', label: 'Search' },
         { id: 'trolley', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z', count: cart.length, label: 'Trolley' },
         { id: 'rewards', icon: 'M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V6a2 2 0 10-2 2h2zm0 0l4 3m-4 0l-4-3', label: 'Rewards' },
         { id: 'profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', label: 'Profile' }
       ].map(item => (
         <button key={item.id} onClick={() => setActiveTab(item.id)} className={`relative p-2 rounded-2xl transition-all flex flex-col items-center group ${activeTab === item.id ? 'text-green-700 scale-110' : 'text-gray-300'}`}>
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} /></svg>
            <span className="text-[8px] font-black uppercase mt-1.5 tracking-widest">{item.label}</span>
            {item.count ? <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xl">{item.count}</span> : null}
         </button>
       ))}
    </div>
  );

  return (
    <div className="max-w-md mx-auto h-screen bg-[#f8fafc] md:max-w-none md:flex overflow-hidden relative text-black">
      {!isAuthenticated ? <AuthScreen onAuthComplete={handleAuthComplete} /> : (
        <>
          {showConfirmation && (
            <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-500">
              <div className="bg-white w-full max-w-sm rounded-[56px] shadow-2xl p-8 flex flex-col max-h-[90vh] text-black text-center">
                 <div className="w-16 h-16 gradient-green rounded-[30px] flex items-center justify-center text-white mx-auto shadow-xl mb-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
                 </div>
                 <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-tight">Order Confirmed!</h2>
                 <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">Ref: #{showConfirmation.id}</p>
                 <button onClick={() => { setTrackingOrderId(showConfirmation.id); setShowConfirmation(null); setActiveTab('home'); }} className="mt-8 w-full py-5 gradient-green text-white rounded-[24px] font-black text-[11px] uppercase tracking-widest shadow-xl">Track Order</button>
                 <button onClick={() => setShowConfirmation(null)} className="mt-4 w-full py-4 text-gray-400 font-black text-[10px] uppercase tracking-widest">Done</button>
              </div>
            </div>
          )}

          {trackingOrderId && (() => {
            const order = orders.find(o => o.id === trackingOrderId);
            if (!order) return null;
            const steps = ['PLACED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
            const currentStepIdx = steps.indexOf(order.status);
            return (
              <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-2xl flex items-center justify-center p-0 md:p-10 animate-in fade-in duration-300 text-black">
                 <div className="bg-white w-full max-w-3xl h-full md:h-auto md:max-h-[90vh] md:rounded-[56px] shadow-2xl flex flex-col overflow-hidden">
                    <div className="p-8 gradient-green text-white flex justify-between items-center">
                       <div><h2 className="text-xl font-black uppercase tracking-tight">Track Your Trolley</h2><p className="text-[10px] font-black opacity-60 uppercase mt-1">Ref: #{order.id}</p></div>
                       <button onClick={() => setTrackingOrderId(null)} className="bg-white/10 p-4 rounded-2xl">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                       </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-10 space-y-12">
                       <div className="space-y-8">
                          {steps.map((step, idx) => (
                            <div key={step} className="flex items-start space-x-6 relative">
                               {idx < steps.length - 1 && <div className={`absolute left-4 top-10 w-1 h-12 ${idx < currentStepIdx ? 'bg-green-600' : 'bg-gray-100'}`}></div>}
                               <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${idx <= currentStepIdx ? 'bg-green-700 text-white shadow-lg shadow-green-200' : 'bg-gray-100 text-gray-300'}`}>
                                  {idx < currentStepIdx ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg> : <span className="text-[10px] font-black">{idx + 1}</span>}
                               </div>
                               <div>
                                  <p className={`text-sm font-black uppercase tracking-widest ${idx <= currentStepIdx ? 'text-gray-900' : 'text-gray-300'}`}>{step.replace(/_/g, ' ')}</p>
                                  <p className="text-[10px] font-bold text-gray-400 mt-1">{idx <= currentStepIdx ? 'Processing update live' : 'Pending stage'}</p>
                               </div>
                            </div>
                          ))}
                       </div>
                       <div className="bg-orange-50 p-6 rounded-[32px] border border-orange-100 flex items-center space-x-5">
                          <div className="w-16 h-16 rounded-[24px] bg-white shadow-sm flex items-center justify-center text-3xl">🚚</div>
                          <div>
                             <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest">ETA Arrival</p>
                             <p className="text-xl font-black text-gray-900">{order.estimatedArrival || '15:20'}</p>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            );
          })()}

          {selectedProduct && (
            <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-xl flex items-end md:items-center justify-center p-0 md:p-10 animate-in fade-in duration-300 text-black">
               <div className="bg-white w-full max-w-3xl rounded-t-[56px] md:rounded-[56px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
                  <div className="relative aspect-video md:aspect-auto md:w-1/2 bg-gray-50">
                     <img src={selectedProduct.image} className="w-full h-full object-cover" alt="" />
                     <button onClick={() => setSelectedProduct(null)} className="absolute top-8 left-8 p-4 bg-white/30 backdrop-blur-xl text-white rounded-3xl">
                       <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                     </button>
                  </div>
                  <div className="p-10 md:w-1/2 flex flex-col justify-between space-y-8 overflow-y-auto">
                     <div className="space-y-4">
                        <p className="text-[11px] font-black text-green-700 uppercase tracking-[4px]">{selectedProduct.category}</p>
                        <h2 className="text-4xl font-black text-gray-800 tracking-tighter leading-tight">{selectedProduct.name}</h2>
                     </div>
                     <div className="space-y-8">
                        <div className="flex justify-between items-center">
                           <p className="text-5xl font-black text-gray-900 tracking-tighter">R{(selectedProduct.promoPrice || selectedProduct.price).toFixed(2)}</p>
                           <div className="flex items-center space-x-5 bg-gray-50 p-2 rounded-[32px] border-2 border-gray-100">
                              <button onClick={() => updateQuantity(selectedProduct.id, -1)} className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center font-black">-</button>
                              <span className="text-2xl font-black px-4">{getProductQuantityInCart(selectedProduct.id)}</span>
                              <button onClick={() => addToCart(selectedProduct)} className="w-14 h-14 bg-green-700 text-white rounded-2xl flex items-center justify-center font-black">+</button>
                           </div>
                        </div>
                        <button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="w-full py-7 gradient-green text-white rounded-[32px] font-black text-xl shadow-2xl active:scale-95 transition-all">Add To Trolley</button>
                     </div>
                  </div>
               </div>
            </div>
          )}

          <div className="hidden md:flex w-96 h-screen sticky top-0 bg-white border-r border-gray-100 flex-col p-10 z-50 text-black">
            <div className="flex items-center space-x-4 mb-16">
              <div className="w-14 h-14 gradient-orange rounded-3xl flex items-center justify-center text-white shadow-2xl animate-trolley">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
              </div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">Full Trolley</h1>
            </div>
            <div className="space-y-4 flex-1">
              {[
                { id: 'home', label: 'Marketplace', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
                { id: 'search', label: 'Explore', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
                { id: 'trolley', label: 'My Trolley', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z', count: cart.length },
                { id: 'rewards', label: 'Rewards', icon: 'M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V6a2 2 0 10-2 2h2zm0 0l4 3m-4 0l-4-3' },
                { id: 'profile', label: 'Account', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
              ].map(item => (
                <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center justify-between px-8 py-5 rounded-[32px] font-black transition-all ${activeTab === item.id ? 'bg-green-700 text-white shadow-2xl translate-x-4' : 'text-gray-400'}`}>
                  <div className="flex items-center space-x-5">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} /></svg>
                    <span className="uppercase tracking-widest text-[11px]">{item.label}</span>
                  </div>
                  {item.count ? <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-[10px]">{item.count}</span> : null}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 h-screen relative bg-[#f8fafc] flex flex-col min-w-0">
            {role === AppRole.ADMIN ? (
              <div className="overflow-y-auto h-full no-scrollbar">
                <AdminDashboard products={products} setProducts={setProducts} categories={categories} setCategories={setCategories} drivers={drivers} setDrivers={setDrivers} shifts={shifts} setShifts={setShifts} promotions={promotions} setPromotions={setPromotions} campaigns={campaigns} setCampaigns={setCampaigns} promoCodes={promoCodes} setPromoCodes={setPromoCodes} orders={orders} setOrders={setOrders} registeredUsers={registeredUsers} />
              </div>
            ) : (
              <>
                {activeTab !== 'trolley' && activeTab !== 'profile' && activeTab !== 'search' && activeTab !== 'rewards' && renderHeader()}
                <div className="flex-1 overflow-hidden relative">
                  {activeTab === 'home' && <div className="h-full overflow-y-auto no-scrollbar">{renderHome()}</div>}
                  {activeTab === 'search' && renderSearch()}
                  {activeTab === 'rewards' && (
                    <div className="h-full overflow-y-auto no-scrollbar p-6 space-y-8 pt-12">
                       <div className="bg-white p-10 rounded-[56px] shadow-sm border border-gray-100 flex flex-col items-center text-center relative overflow-hidden group">
                         <div className="absolute top-0 right-0 p-6"><div className="bg-green-100 text-green-700 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-green-200">Platinum Tier</div></div>
                         <div className="w-20 h-20 gradient-orange rounded-[28px] flex items-center justify-center text-white shadow-2xl mb-6 text-3xl font-black">⭐</div>
                         <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none mb-2">My Balance</h2>
                         <p className="text-6xl font-black text-green-700 tracking-tighter">{user.points.toLocaleString()} <span className="text-lg uppercase text-gray-300 ml-1">Pts</span></p>
                         
                         <div className="w-full max-w-xs mt-8 space-y-2">
                            <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gray-400">
                               <span>Platinum</span>
                               <span>250 Pts to Diamond</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                               <div className="h-full gradient-green w-4/5 rounded-full"></div>
                            </div>
                         </div>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
                             <h3 className="text-sm font-black uppercase tracking-widest">Redemption Store</h3>
                             <div className="space-y-3">
                                {[
                                   { label: 'Free Delivery', cost: 500, icon: '🚚' },
                                   { label: 'R50 Store Voucher', cost: 1000, icon: '🎫' },
                                   { label: 'R100 Store Voucher', cost: 1800, icon: '🎁' }
                                ].map((reward, i) => (
                                   <button key={i} className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:border-green-200 transition-all">
                                      <div className="flex items-center space-x-4">
                                         <span className="text-xl">{reward.icon}</span>
                                         <div className="text-left">
                                            <p className="text-xs font-black text-gray-800">{reward.label}</p>
                                            <p className="text-[9px] font-bold text-green-600 uppercase">{reward.cost} Points</p>
                                         </div>
                                      </div>
                                      <svg className="w-4 h-4 text-gray-300 group-hover:text-green-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"/></svg>
                                   </button>
                                ))}
                             </div>
                          </div>
                          
                          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
                             <h3 className="text-sm font-black uppercase tracking-widest">Points Activity</h3>
                             <div className="space-y-4">
                                {[
                                   { desc: 'Order #A241B Completed', pts: '+42', type: 'gain' },
                                   { desc: 'Weekly Game Bonus', pts: '+100', type: 'gain' },
                                   { desc: 'R50 Voucher Redemption', pts: '-1000', type: 'loss' }
                                ].map((log, i) => (
                                   <div key={i} className="flex justify-between items-center border-b border-gray-50 pb-3">
                                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tight">{log.desc}</p>
                                      <p className={`text-xs font-black ${log.type === 'gain' ? 'text-green-600' : 'text-orange-500'}`}>{log.pts}</p>
                                   </div>
                                ))}
                             </div>
                          </div>
                       </div>

                       <div className="max-w-lg mx-auto w-full">
                          <Gamification onReward={(pts) => setUser(prev => ({ ...prev, points: prev.points + pts }))} />
                       </div>
                    </div>
                  )}
                  {activeTab === 'trolley' && <div className="h-full overflow-hidden">{renderTrolley()}</div>}
                  {activeTab === 'profile' && <div className="h-full overflow-hidden"><ProfileSection user={user} setUser={setUser} orders={orders} disputes={disputes} onTrackOrder={(id) => setTrackingOrderId(id)} onReorder={handleReorder} onCreateDispute={handleCreateDispute} /></div>}
                </div>
                {renderNavbar()}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default App;
