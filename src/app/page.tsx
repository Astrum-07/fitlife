"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { 
  Activity, Flame, Scale, CheckCircle2, Plus, 
  User as UserIcon, LogOut, Circle, Trash2, 
  Info, Save, Loader2, ArrowRight, Droplets, Lightbulb, Zap, X,
  ChevronRight // Xatoni tuzatish uchun qo'shildi
} from "lucide-react";

interface UserData {
  id: string;
  uid: string;
  firstName: string;
  password?: string;
  weight: number;
  height: number;
  age: number;
  activityFactor: number;
}

interface ITodo {
  id: string;
  uid: string;
  task: string;
  isCompleted: boolean;
}

export default function FitLifeApp() {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<"loading" | "auth" | "home" | "todos" | "profile">("loading");
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [user, setUser] = useState<UserData | null>(null);
  const [todos, setTodos] = useState<ITodo[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [newTask, setNewTask] = useState("");

  const [showBmiModal, setShowBmiModal] = useState(false);
  const [showBmrModal, setShowBmrModal] = useState(false);

  const [authForm, setAuthForm] = useState({
    firstName: "", password: "", age: 25, weight: 70, height: 175, activityFactor: 1.2
  });

  useEffect(() => {
    setMounted(true);
    const uid = localStorage.getItem("user_uid") || Cookies.get("user_uid");
    if (uid) { loadAllData(uid); } else { setView("auth"); }
  }, []);

  const loadAllData = async (uid: string) => {
    try {
      const uRes = await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/users?uid=${uid}`);
      const uData = await uRes.json();
      if (Array.isArray(uData) && uData.length > 0) {
        setUser(uData[0]);
        const tRes = await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/todos?uid=${uid}`);
        const tData = await tRes.json();
        setTodos(Array.isArray(tData) ? [...tData].reverse() : []);
        setView("home");
      } else { setView("auth"); }
    } catch { setView("auth"); }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      if (authMode === "register") {
        const uid = Math.random().toString(36).substring(7);
        const res = await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...authForm, uid }) });
        if (res.ok) {
          const d = await res.json();
          localStorage.setItem("user_uid", uid);
          Cookies.set("user_uid", uid, { expires: 365 });
          setUser(d); setView("home");
        }
      } else {
        const res = await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/users?firstName=${authForm.firstName}`);
        const data = await res.json();
        const found = data.find((u: any) => u.password === authForm.password);
        if (found) {
          localStorage.setItem("user_uid", found.uid);
          Cookies.set("user_uid", found.uid, { expires: 365 });
          setUser(found); loadAllData(found.uid);
        } else alert("Xato!");
      }
    } catch { alert("Xato!"); }
    setActionLoading(false);
  };

  const onAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || !user) return;
    setActionLoading(true);
    await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/todos`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: user.uid, task: newTask, isCompleted: false })
    });
    setNewTask(""); loadAllData(user.uid); setActionLoading(false);
  };

  const onToggleTodo = async (id: string, s: boolean) => {
    setTodos(prev => prev.map(t => t.id === id ? {...t, isCompleted: !s} : t));
    await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/todos/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isCompleted: !s }) });
  };

  const onDeleteTodo = async (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
    await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/todos/${id}`, { method: "DELETE" });
  };

  const onUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return;
    setActionLoading(true);
    await fetch(`https://69080b1eb49bea95fbf23575.mockapi.io/api/v1/users/${user.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(user) });
    setActionLoading(false); setView("home");
  };

  if (!mounted) return null;

  const bmi = user ? parseFloat((user.weight / ((user.height / 100) ** 2)).toFixed(1)) : 0;
  const bmr = user ? (10 * user.weight) + (6.25 * user.height) - (5 * user.age) + 5 : 0;
  const totalCals = user ? Math.round(bmr * user.activityFactor) : 0;

  const bmiStatus = ((val: number) => {
    if (val < 18.5) return { label: "Juda ozg'in", color: "text-sky-500", bg: "bg-sky-50" };
    if (val < 25) return { label: "Norma", color: "text-green-600", bg: "bg-green-50" };
    if (val < 30) return { label: "Ortiqcha vazn", color: "text-yellow-600", bg: "bg-yellow-50" };
    return { label: "Semizlik", color: "text-orange-500", bg: "bg-orange-50" };
  })(bmi);

  const Modal = ({ title, children, onClose }: any) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[40px] p-8 shadow-2xl relative animate-in zoom-in duration-300 text-slate-900">
        <button onClick={onClose} className="absolute right-6 top-6 text-slate-300 hover:text-slate-900"><X size={24}/></button>
        <h3 className="text-2xl font-black mb-4 uppercase">{title}</h3>
        <div className="text-sm font-bold text-slate-600 leading-relaxed">{children}</div>
        <button onClick={onClose} className="w-full mt-8 bg-slate-900 text-white p-5 rounded-2xl font-black">TUSHUNDIM</button>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F8FAFC] min-h-screen font-sans text-slate-900">
      
      {showBmiModal && (
        <Modal title="BMI tahlili" onClose={() => setShowBmiModal(false)}>
          Tana massa indeksi bo'y va vazn nisbatini ko'rsatadi.<br/><br/>
          • 18.5 ↓ : Ozg'in | 18.5-24.9 : Ideal | 25-29.9 : Ortiqcha | 30 ↑ : Semizlik
        </Modal>
      )}
      {showBmrModal && (
        <Modal title="Kaloriya sarfi" onClose={() => setShowBmrModal(false)}>
          <b>BMR ({Math.round(bmr)} kkal):</b> Harakatsiz sarf.<br/>
          <b>Umumiy ({totalCals} kkal):</b> Harakat bilan sarf.
        </Modal>
      )}

      {/* --- RESPONSIVE KONTEYNER --- */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        
        {view === "auth" && (
          <div className="min-h-screen flex items-center justify-center py-12">
            <div className="bg-white w-full max-w-md p-10 rounded-[50px] shadow-2xl border border-slate-100">
              <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl text-white"><Zap fill="white" size={30}/></div>
              <h1 className="text-3xl font-black text-center mb-10 tracking-tighter uppercase">FitLife Pro</h1>
              <form onSubmit={handleAuth} className="space-y-4">
                <input required placeholder="Ismingiz" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setAuthForm({...authForm, firstName: e.target.value})} />
                <input required type="password" placeholder="Parol" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setAuthForm({...authForm, password: e.target.value})} />
                {authMode === "register" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <input required type="number" placeholder="Vazn" className="p-5 bg-slate-50 rounded-2xl font-bold outline-none" onChange={e => setAuthForm({...authForm, weight: Number(e.target.value)})} />
                      <input required type="number" placeholder="Bo'y" className="p-5 bg-slate-50 rounded-2xl font-bold outline-none" onChange={e => setAuthForm({...authForm, height: Number(e.target.value)})} />
                    </div>
                    <input required type="number" placeholder="Yoshingiz" className="w-full p-5 bg-slate-50 rounded-2xl font-bold outline-none" onChange={e => setAuthForm({...authForm, age: Number(e.target.value)})} />
                  </div>
                )}
                <button className="w-full bg-slate-900 text-white p-6 rounded-[30px] font-black shadow-xl mt-4 uppercase tracking-widest">{actionLoading ? "..." : (authMode === "register" ? "Boshlash" : "Kirish")}</button>
              </form>
              <button onClick={() => setAuthMode(authMode === "register" ? "login" : "register")} className="w-full text-center mt-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">{authMode === "register" ? "Kirish" : "Ro'yxatdan o'tish"}</button>
            </div>
          </div>
        )}

        {view === "home" && user && (
          <div className="py-8 animate-in fade-in duration-700">
            <header className="flex justify-between items-center mb-10">
              <h2 className="text-3xl sm:text-4xl font-black tracking-tighter">Salom, {user.firstName}! 👋</h2>
              <button onClick={() => { localStorage.clear(); Cookies.remove("user_uid"); window.location.reload(); }} className="bg-white p-4 rounded-2xl shadow-sm text-slate-300 hover:text-red-500 transition-all"><LogOut size={24}/></button>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div onClick={() => setShowBmiModal(true)} className={`lg:col-span-2 p-10 rounded-[50px] ${bmiStatus.bg} border-2 border-white shadow-xl cursor-pointer relative overflow-hidden group`}>
                <p className="text-xs font-black uppercase opacity-60 flex items-center gap-2">BMI Ko'rsatkichi <Info size={16}/></p>
                <h3 className={`text-8xl font-black my-2 ${bmiStatus.color} tracking-tighter`}>{bmi}</h3>
                <p className={`font-black uppercase text-xl ${bmiStatus.color}`}>{bmiStatus.label}</p>
                <Activity className="absolute right-[-40px] bottom-[-40px] opacity-[0.03] scale-[4]"/>
              </div>
              <div className="space-y-6">
                <div onClick={() => setShowBmrModal(true)} className="bg-blue-600 p-10 rounded-[50px] shadow-2xl text-white cursor-pointer relative overflow-hidden group">
                  <p className="text-xs font-bold opacity-70 uppercase">Kunlik ehtiyoj</p>
                  <h3 className="text-5xl font-black mt-2 tracking-tighter">{totalCals} <span className="text-sm">kkal</span></h3>
                  <Zap className="absolute right-[-20px] bottom-[-20px] opacity-20" size={120}/>
                </div>
                <div onClick={() => setShowBmrModal(true)} className="bg-white p-8 rounded-[45px] border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="bg-orange-50 p-4 rounded-2xl text-orange-500"><Flame size={28}/></div>
                    <div><p className="text-[10px] font-black text-slate-400 uppercase">Harakatsiz</p><p className="text-2xl font-black">{Math.round(bmr)} kkal</p></div>
                  </div>
                  <ChevronRight className="text-slate-200" />
                </div>
              </div>
            </div>
            <section className="mt-12 bg-white p-10 rounded-[50px] shadow-sm border border-slate-50 max-w-3xl">
              <h4 className="text-lg font-black mb-6 flex items-center gap-3 text-slate-800"><Lightbulb className="text-yellow-500" size={24}/> TAVSIYA</h4>
              <p className="text-sm font-bold leading-relaxed text-slate-500">
                Sizning harakatsiz sarfingiz {Math.round(bmr)} kkal. Sog'lom hayot uchun kuniga {totalCals} kkal iste'mol qiling va kamida {(user.weight * 0.035).toFixed(1)} litr suv iching.
              </p>
            </section>
          </div>
        )}

        {view === "todos" && user && (
          <div className="py-8 max-w-3xl mx-auto w-full">
            <h1 className="text-5xl font-black tracking-tighter mb-10">Kunlik<br/>Reja</h1>
            <form onSubmit={onAddTodo} className="flex items-center gap-2 mb-12 bg-white p-2 pl-8 rounded-[40px] shadow-xl border border-slate-50">
              <input value={newTask} onChange={e=>setNewTask(e.target.value)} placeholder="Yangi vazifa..." className="flex-1 bg-transparent border-none font-bold outline-none text-lg py-4" />
              <button className="bg-blue-600 text-white p-6 rounded-[32px] shadow-xl active:scale-90 transition-all"><Plus size={28}/></button>
            </form>
            <div className="space-y-4">
              {todos.map(t => (
                <div key={t.id} className={`flex items-center justify-between p-7 rounded-[40px] border-2 transition-all ${t.isCompleted ? 'bg-slate-50 border-transparent opacity-40' : 'bg-white border-white shadow-sm'}`}>
                  <div onClick={() => onToggleTodo(t.id, t.isCompleted)} className="flex items-center gap-6 flex-1 cursor-pointer">
                    <div className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center ${t.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-100 bg-slate-50'}`}>
                      {t.isCompleted && <CheckCircle2 size={24}/>}
                    </div>
                    <span className={`font-black text-lg ${t.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>{t.task}</span>
                  </div>
                  <button onClick={() => onDeleteTodo(t.id)} className="text-slate-200 hover:text-red-500 p-3"><Trash2 size={24}/></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "profile" && user && (
          <div className="py-8 max-w-2xl mx-auto w-full">
            <h1 className="text-5xl font-black tracking-tighter mb-12">Profil Sozlamalari</h1>
            <form onSubmit={onUpdateProfile} className="space-y-6 bg-white p-12 rounded-[55px] shadow-sm border border-slate-100">
              <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 ml-6 uppercase">Ism</label><input value={user.firstName} onChange={e => setUser({...user, firstName: e.target.value})} className="w-full p-6 bg-slate-50 rounded-[30px] font-black outline-none border-2 border-transparent focus:border-blue-100 transition-all" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 ml-6 uppercase">Vazn (kg)</label><input type="number" value={user.weight} onChange={e => setUser({...user, weight: Number(e.target.value)})} className="w-full p-6 bg-slate-50 rounded-[30px] font-black outline-none" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 ml-6 uppercase">Bo'y (sm)</label><input type="number" value={user.height} onChange={e => setUser({...user, height: Number(e.target.value)})} className="w-full p-6 bg-slate-50 rounded-[30px] font-black outline-none" /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 ml-6 uppercase">Yosh</label><input type="number" value={user.age} onChange={e => setUser({...user, age: Number(e.target.value)})} className="w-full p-6 bg-slate-50 rounded-[30px] font-black outline-none" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 ml-6 uppercase">Faollik</label><select value={user.activityFactor} onChange={e => setUser({...user, activityFactor: Number(e.target.value)})} className="w-full p-6 bg-slate-50 rounded-[30px] font-black outline-none cursor-pointer"><option value="1.2">1.2</option><option value="1.3">1.3</option><option value="1.6">1.6</option><option value="1.7">1.7</option><option value="1.9">1.9</option></select></div>
              </div>
              <button disabled={actionLoading} className="w-full bg-slate-900 text-white p-7 rounded-[35px] font-black shadow-2xl flex items-center justify-center gap-4 active:scale-95 transition-all mt-6 uppercase text-xs">
                {actionLoading ? "..." : <><Save size={24}/> SAQLASH</>}
              </button>
            </form>
          </div>
        )}

      </div>

      {/* --- NAVIGATION (CENTRALIZED) --- */}
      {user && (
        <div className="fixed bottom-10 left-0 right-0 z-[60] flex justify-center px-6">
          <nav className="bg-slate-900/90 backdrop-blur-xl rounded-[40px] p-2.5 flex items-center gap-2 shadow-2xl border border-white/10">
            <button onClick={() => setView("home")} className={`p-5 rounded-[30px] transition-all ${view === "home" ? 'bg-blue-600 text-white scale-110 shadow-lg' : 'text-slate-500 hover:text-white'}`}><Activity size={26}/></button>
            <button onClick={() => setView("todos")} className={`p-5 rounded-[30px] transition-all ${view === "todos" ? 'bg-blue-600 text-white scale-110 shadow-lg' : 'text-slate-500 hover:text-white'}`}><CheckCircle2 size={26}/></button>
            <button onClick={() => setView("profile")} className={`p-5 rounded-[30px] transition-all ${view === "profile" ? 'bg-blue-600 text-white scale-110 shadow-lg' : 'text-slate-500 hover:text-white'}`}><UserIcon size={26}/></button>
          </nav>
        </div>
      )}

    </div>
  );
}