
import React, { useState } from 'react';
import { UserProfile, Order, UserAddress, CartItem, Dispute, DisputeReason, ResolutionPreference } from '../types';
import { resolveDispute } from '../services/geminiService';

interface ProfileSectionProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  orders: Order[];
  disputes: Dispute[];
  onTrackOrder?: (id: string) => void;
  onReorder?: (items: CartItem[]) => void;
  onCreateDispute?: (dispute: Dispute) => void;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({ user, setUser, orders, disputes, onTrackOrder, onReorder, onCreateDispute }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'disputes'>('profile');
  const [isDisputing, setIsDisputing] = useState(false);
  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState<DisputeReason>('MISSING');
  const [disputePref, setDisputePref] = useState<ResolutionPreference>('REFUND');
  const [disputeDescription, setDisputeDescription] = useState('');
  const [disputeItemIds, setDisputeItemIds] = useState<Set<string>>(new Set());
  const [isResolving, setIsResolving] = useState(false);

  // Settings edit state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(user.name);
  const [tempEmail, setTempEmail] = useState(user.email);
  const [tempPhone, setTempPhone] = useState(user.phone || '');
  const [tempLoyalty, setTempLoyalty] = useState(user.loyaltyCardNumber || '');

  const selectedOrderItems = orders.find(o => o.id === disputeOrderId)?.items || [];

  const toggleDisputeItem = (itemId: string) => {
    const newItems = new Set(disputeItemIds);
    if (newItems.has(itemId)) newItems.delete(itemId);
    else newItems.add(itemId);
    setDisputeItemIds(newItems);
  };

  const submitDispute = async () => {
    if (!disputeOrderId) return;
    setIsResolving(true);
    
    const itemNames = selectedOrderItems.filter(i => disputeItemIds.has(i.id)).map(i => i.name).join(', ');
    const context = `Reason: ${disputeReason}. Items: ${itemNames || 'Whole Order'}. Pref: ${disputePref}. Desc: ${disputeDescription}`;
    const aiComment = await resolveDispute(context);
    
    const newDispute: Dispute = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      orderId: disputeOrderId,
      itemIds: Array.from(disputeItemIds),
      reason: disputeReason,
      description: disputeDescription,
      resolutionPreference: disputePref,
      status: 'PENDING',
      images: [],
      createdAt: new Date().toISOString(),
      aiComment: aiComment || "We've received your request and are reviewing it."
    };

    onCreateDispute?.(newDispute);
    setIsResolving(false);
    setIsDisputing(false);
    setDisputeDescription('');
    setDisputeItemIds(new Set());
    setActiveTab('disputes');
  };

  const handleSaveProfile = () => {
    setUser({ ...user, name: tempName, email: tempEmail, phone: tempPhone, loyaltyCardNumber: tempLoyalty });
    setIsEditingProfile(false);
  };

  const togglePreference = (key: keyof UserProfile['communicationPreferences']) => {
    setUser({
      ...user,
      communicationPreferences: {
        ...user.communicationPreferences,
        [key]: !user.communicationPreferences[key]
      }
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#f8fafc] text-black">
      {/* Sticky Header Section */}
      <div className="bg-white border-b border-gray-100 flex-shrink-0 pt-10 pb-4 px-6 z-40">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none mb-6">Account</h2>
        
        <div className="flex bg-gray-50 p-1.5 rounded-[22px] border border-gray-100">
           {[
             { id: 'profile', label: 'Settings' },
             { id: 'orders', label: 'History' },
             { id: 'disputes', label: 'Issues' }
           ].map(tab => (
             <button 
               key={tab.id}
               onClick={() => setActiveTab(tab.id as any)}
               className={`flex-1 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-green-700 text-white shadow-lg' : 'text-gray-400'}`}
             >
               {tab.label}
             </button>
           ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar pb-32">
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Identity Card */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 relative overflow-hidden">
              {!isEditingProfile && (
                <button onClick={() => setIsEditingProfile(true)} className="absolute top-6 right-6 p-2 text-green-700 bg-green-50 rounded-xl">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                </button>
              )}
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-[32px] overflow-hidden border-4 border-green-50 shadow-xl mb-4 bg-green-50">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                {isEditingProfile ? (
                  <div className="w-full space-y-3 mt-4 text-left">
                    <div>
                      <label className="text-[8px] font-black uppercase text-gray-400 ml-1">Full Name</label>
                      <input value={tempName} onChange={e => setTempName(e.target.value)} placeholder="Full Name" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-xs font-black uppercase tracking-widest" />
                    </div>
                    <div>
                      <label className="text-[8px] font-black uppercase text-gray-400 ml-1">Email</label>
                      <input value={tempEmail} onChange={e => setTempEmail(e.target.value)} placeholder="Email" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-xs font-black uppercase tracking-widest" />
                    </div>
                    <div>
                      <label className="text-[8px] font-black uppercase text-gray-400 ml-1">Phone</label>
                      <input value={tempPhone} onChange={e => setTempPhone(e.target.value)} placeholder="Phone Number" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-xs font-black uppercase tracking-widest" />
                    </div>
                    <div>
                      <label className="text-[8px] font-black uppercase text-gray-400 ml-1">Loyalty Card</label>
                      <input value={tempLoyalty} onChange={e => setTempLoyalty(e.target.value)} placeholder="Loyalty Card Number" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-xs font-black uppercase tracking-widest" />
                    </div>
                    <div className="flex space-x-2 pt-2">
                      <button onClick={handleSaveProfile} className="flex-1 py-4 gradient-green text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg">Save</button>
                      <button onClick={() => setIsEditingProfile(false)} className="flex-1 py-4 bg-gray-100 text-gray-400 rounded-2xl text-[10px] font-black uppercase">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-black text-gray-800 tracking-tight">{user.name}</h2>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{user.email}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{user.phone || 'No phone added'}</p>
                    {user.loyaltyCardNumber && <p className="text-[9px] font-black text-green-700 bg-green-50 px-4 py-1.5 rounded-full mt-3 uppercase tracking-widest">Card: {user.loyaltyCardNumber}</p>}
                  </>
                )}
              </div>
            </div>

            {/* Hubs */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
               <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest px-2">Saved Spots</h3>
               <div className="space-y-3">
                {user.addresses.map((addr) => (
                  <div key={addr.id} className={`p-5 rounded-[28px] border transition-all ${user.defaultAddressId === addr.id ? 'border-green-500 bg-green-50' : 'border-gray-50 bg-gray-50/50'} flex justify-between items-center`}>
                    <div className="truncate pr-4 text-black">
                      <p className="text-[10px] font-black text-gray-800 uppercase tracking-tight">{addr.label}</p>
                      <p className="text-[10px] text-gray-400 font-bold truncate mt-1">{addr.address}</p>
                    </div>
                    {user.defaultAddressId === addr.id && <svg className="w-5 h-5 text-green-700 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>}
                  </div>
                ))}
               </div>
            </div>

            {/* Notifications */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
               <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest px-2">Alerts</h3>
               <div className="space-y-4">
                 {(['push', 'sms', 'email'] as const).map(pref => (
                   <div key={pref} className="flex justify-between items-center px-2">
                     <span className="text-[11px] font-black text-gray-700 uppercase tracking-widest">{pref} Notifications</span>
                     <button onClick={() => togglePreference(pref)} className={`w-12 h-6 rounded-full transition-all relative ${user.communicationPreferences[pref] ? 'bg-green-600' : 'bg-gray-200'}`}>
                       <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${user.communicationPreferences[pref] ? 'left-7' : 'left-1'}`}></div>
                     </button>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4 animate-in slide-in-from-bottom-6 duration-500">
             {orders.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-[40px] shadow-sm border border-gray-100">
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">No previous orders</p>
               </div>
             ) : orders.map(order => (
               <div key={order.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 space-y-4 hover:shadow-md transition-all text-black">
                  <div className="flex justify-between items-start">
                     <div>
                        <p className="text-xs font-black text-gray-800 uppercase tracking-tight">Order #{order.id}</p>
                        <p className="text-[10px] font-bold text-gray-400 mt-1">{new Date(order.date).toLocaleDateString()}</p>
                     </div>
                     <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${order.status === 'DELIVERED' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>
                        {order.status.replace(/_/g, ' ')}
                     </span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                     <div>
                       <p className="text-base font-black text-gray-900">R{order.total.toFixed(2)}</p>
                       <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{order.items.length} items</p>
                     </div>
                     <div className="flex space-x-2">
                        {order.status !== 'DELIVERED' && (
                           <button onClick={() => onTrackOrder?.(order.id)} className="px-4 py-2.5 bg-green-700 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-md active:scale-95 transition-all">Track Progress</button>
                        )}
                        {order.status === 'DELIVERED' && (
                           <button onClick={() => { setDisputeOrderId(order.id); setIsDisputing(true); }} className="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-[9px] font-black uppercase tracking-widest border border-red-100 active:scale-95 transition-all">Report</button>
                        )}
                        <button onClick={() => onReorder?.(order.items)} className="px-4 py-2.5 bg-gray-50 text-gray-600 rounded-xl text-[9px] font-black uppercase tracking-widest border border-gray-200 active:scale-95 transition-all">Reorder</button>
                     </div>
                  </div>
               </div>
             ))}
          </div>
        )}

        {activeTab === 'disputes' && (
          <div className="space-y-4 animate-in slide-in-from-bottom-6 duration-500">
             {disputes.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-[40px] shadow-sm border border-gray-100">
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">No active cases</p>
               </div>
             ) : disputes.map(d => (
               <div key={d.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 space-y-4 text-black">
                  <div className="flex justify-between items-start">
                     <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Case #{d.id}</p>
                        <h4 className="text-sm font-black text-gray-800 mt-1">{d.reason.replace(/_/g, ' ')} ISSUE</h4>
                     </div>
                     <span className="px-3 py-1 rounded-full text-[8px] font-black uppercase bg-orange-50 text-orange-600 border border-orange-100">{d.status}</span>
                  </div>
                  <div className="bg-green-50/50 p-5 rounded-[24px] border border-green-100 relative overflow-hidden">
                     <p className="text-[9px] font-black text-green-700 uppercase tracking-widest mb-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                        Support Resolution:
                     </p>
                     <p className="text-xs font-bold text-gray-700 leading-relaxed italic">{d.aiComment}</p>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-black uppercase text-gray-400 tracking-tighter">
                     <span>Items: {d.itemIds?.length || 'Whole Order'}</span>
                     <span>Order: #{d.orderId}</span>
                  </div>
               </div>
             ))}
          </div>
        )}
      </div>

      {/* Dispute Resolution Overlay */}
      {isDisputing && (
        <div className="fixed inset-0 z-[180] bg-black/60 backdrop-blur-md flex items-end md:items-center justify-center p-0 md:p-6 animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-lg rounded-t-[48px] md:rounded-[48px] shadow-2xl p-8 flex flex-col max-h-[90vh] text-black animate-in slide-in-from-bottom-10">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-black uppercase tracking-tighter">Report Issue: #{disputeOrderId}</h3>
                 <button onClick={() => setIsDisputing(false)} className="text-gray-400 font-black text-lg">×</button>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-thin">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block ml-1">Select Affected Items</label>
                    <div className="space-y-2">
                       {selectedOrderItems.map(item => (
                          <button 
                            key={item.id}
                            onClick={() => toggleDisputeItem(item.id)}
                            className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${disputeItemIds.has(item.id) ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-50 bg-gray-50 text-gray-400'}`}
                          >
                            <span className="text-[10px] font-black uppercase tracking-tight">{item.quantity}x {item.name}</span>
                            <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center ${disputeItemIds.has(item.id) ? 'bg-red-500 border-red-500 text-white' : 'border-gray-200 bg-white'}`}>
                               {disputeItemIds.has(item.id) && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
                            </div>
                          </button>
                       ))}
                    </div>
                    {disputeItemIds.size === 0 && <p className="text-[8px] font-bold text-gray-400 mt-2 italic">* Leave unselected if disputing the whole order service</p>}
                 </div>

                 <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Issue Type</label>
                    <select value={disputeReason} onChange={e => setDisputeReason(e.target.value as any)} className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                        <option value="MISSING">Missing Items</option>
                        <option value="DAMAGED">Damaged Goods</option>
                        <option value="INCORRECT">Wrong Item Sent</option>
                        <option value="POOR_QUALITY">Sub-par Freshness</option>
                    </select>
                 </div>

                 <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Resolution Preference</label>
                    <div className="grid grid-cols-3 gap-2">
                       {(['REFUND', 'CREDIT', 'REPLACEMENT'] as const).map(p => (
                          <button key={p} onClick={() => setDisputePref(p)} className={`py-3 rounded-xl text-[8px] font-black uppercase tracking-tighter border-2 transition-all ${disputePref === p ? 'border-green-600 bg-green-50 text-green-700' : 'border-gray-50 bg-gray-50 text-gray-400'}`}>{p}</button>
                       ))}
                    </div>
                 </div>

                 <textarea value={disputeDescription} onChange={e => setDisputeDescription(e.target.value)} placeholder="Tell us more about the item issues..." className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 text-xs font-bold min-h-[100px] outline-none" />
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button disabled={isResolving} onClick={submitDispute} className="w-full py-5 gradient-orange text-white rounded-[28px] font-black text-[10px] uppercase tracking-[3px] shadow-xl active:scale-95 transition-all">
                  {isResolving ? 'Processing...' : 'Raise Dispute'}
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSection;
