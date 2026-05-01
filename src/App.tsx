import React, { useState, useEffect } from 'react';
import { 
  Star, MapPin, Heart, Plus, Trash, Search, Filter, 
  Database, Server, Code, Layout, ShieldCheck, Activity, 
  ChevronRight, RefreshCw, Layers, Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Destination {
  id: number;
  name: string;
  description: string;
  location: string;
  type: string;
  averageRating: number;
  numberOfReviews: number;
  isFavorite: boolean;
}

export default function App() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [analyticsResult, setAnalyticsResult] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('explorer');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDest, setNewDest] = useState({ name: '', description: '', location: '', type: 'praia' });
  const [operationLoading, setOperationLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchDestinations();
  }, []);

  const fetchDestinations = async (type?: string, location?: string) => {
    setLoading(true);
    try {
      let url = '/api/destinations';
      const params = new URLSearchParams();
      if (type) params.append('type', type);
      if (location) params.append('location', location);
      if (params.toString()) url += `?${params.toString()}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setDestinations(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const createDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDest),
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewDest({ name: '', description: '', location: '', type: 'praia' });
        fetchDestinations(filterType, search);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRating = async (id: number, stars: number) => {
    setOperationLoading(id);
    try {
      const res = await fetch(`/api/destinations/${id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stars }),
      });
      if (res.ok) {
        fetchDestinations(filterType, search);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setOperationLoading(null);
    }
  };

  const runAnalyticalInference = async () => {
    setIsProcessing(true);
    try {
      const url = `/api/destinations/suggestions/ai${filterType ? `?type=${filterType}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      setAnalyticsResult(data.aiMessage);
    } catch (error) {
      setAnalyticsResult('Erro no processamento do módulo de inferência.');
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleFavorite = async (id: number) => {
    try {
      await fetch(`/api/destinations/${id}/favorite`, { method: 'POST' });
      fetchDestinations(filterType, search);
    } catch (error) { console.error(error); }
  };

  const deleteDestination = async (id: number) => {
    // Para fins acadêmicos, a exclusão é direta para evitar bloqueios de pop-up no preview
    setOperationLoading(id);
    try {
      const res = await fetch(`/api/destinations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchDestinations(filterType, search);
      }
    } catch (error) { 
      console.error(error); 
    } finally {
      setOperationLoading(null);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Sidebar Técnica */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Layers size={20} className="text-white" />
            </div>
            <h1 className="font-bold text-white text-lg tracking-tight">Micro-API</h1>
          </div>
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Gestão de Turismo</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 mt-4">Sistema</p>
          {[
            { id: 'explorer', icon: Layout, label: 'Data Explorer' },
            { id: 'ai', icon: Activity, label: 'Analysis Hub' },
            { id: 'logs', icon: Terminal, label: 'Endpoint Logs' },
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}

          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 mt-8">Configuração</p>
          <div className="px-4 py-3 bg-slate-800/50 rounded-2xl border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Database size={14} className="text-blue-400" />
              <span className="text-[11px] font-mono">SQLite v3.x</span>
            </div>
            <div className="flex items-center gap-2">
              <Server size={14} className="text-green-400" />
              <span className="text-[11px] font-mono">Node/Express Ready</span>
            </div>
          </div>
        </nav>

        <div className="p-6 border-t border-slate-800 text-[10px] font-mono text-slate-500">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span>Status: 200 OK</span>
          </div>
          <span>Environment: Academic_Dev</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
            <Code size={16} />
            <span>Root</span>
            <ChevronRight size={14} />
            <span className="text-slate-900">Turismo_Management_System</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full">
              <ShieldCheck size={14} className="text-blue-600" />
              <span className="text-[11px] font-bold text-slate-600">AUTH: BYPASS_LOCAL</span>
            </div>
            <button 
              onClick={() => fetchDestinations()}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm active:scale-95"
            >
              Refresh Data
            </button>
          </div>
        </header>

        <div className="p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* Dashboard Metrics */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Destinos Totais', value: destinations.length, icon: Database, color: 'blue' },
              { label: 'Média de Avaliação', value: destinations.length > 0 ? (destinations.reduce((acc, d) => acc + d.averageRating, 0) / destinations.length).toFixed(2) : "0.0", icon: Star, color: 'amber' },
              { label: 'Favoritos Set', value: destinations.filter(d => d.isFavorite).length, icon: Heart, color: 'rose' },
              { label: 'System Uptime', value: '100%', icon: Activity, color: 'green' },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600`}>
                  <stat.icon size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-xl font-bold font-mono">{stat.value}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Explorer Tab */}
          {activeTab === 'explorer' && (
            <div className="space-y-6">
              {/* Filter Bar */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                  <input 
                    type="text" 
                    placeholder="Filtrar por nome ou localização..." 
                    className="w-full pl-12 pr-6 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium text-sm"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      fetchDestinations(filterType, e.target.value);
                    }}
                  />
                </div>
                <div className="relative w-full md:w-56">
                  <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <select 
                    className="w-full pl-12 pr-10 py-3 bg-slate-50 border border-slate-100 rounded-2xl appearance-none outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all cursor-pointer text-sm font-medium"
                    value={filterType}
                    onChange={(e) => {
                      setFilterType(e.target.value);
                      fetchDestinations(e.target.value, search);
                    }}
                  >
                    <option value="">Categorias</option>
                    <option value="praia">Praia</option>
                    <option value="montanha">Montanha</option>
                    <option value="cidade">Cidade</option>
                    <option value="natureza">Natureza</option>
                  </select>
                </div>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="bg-slate-900 text-white px-6 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
                >
                  <Plus size={18} /> Novo Destino
                </button>
              </div>

              {/* Data Table */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Destino</th>
                      <th className="px-6 py-4">Tipo</th>
                      <th className="px-6 py-4">Avaliação</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="text-center py-20 text-slate-400 italic">
                          Processando consulta ao banco de dados...
                        </td>
                      </tr>
                    ) : (
                      destinations.map(dest => (
                        <tr key={dest.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-4 font-mono text-slate-400">{dest.id.toString().padStart(3, '0')}</td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800">{dest.name}</div>
                            <div className="text-xs text-slate-500 font-medium flex items-center gap-1">
                              <MapPin size={10} className="text-blue-500" /> {dest.location}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] font-bold uppercase text-slate-500">
                              {dest.type}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1 group/rating">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  onClick={() => handleRating(dest.id, star)}
                                  disabled={operationLoading === dest.id}
                                  className={`transition-all ${
                                    star <= Math.round(dest.averageRating)
                                      ? 'text-amber-400'
                                      : 'text-slate-200 hover:text-amber-200'
                                  } ${operationLoading === dest.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-125'}`}
                                >
                                  <Star size={14} fill={star <= Math.round(dest.averageRating) ? 'currentColor' : 'none'} />
                                </button>
                              ))}
                              <span className="ml-2 font-mono text-[11px] text-slate-400">
                                ({dest.averageRating.toFixed(1)})
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {dest.isFavorite ? (
                              <span className="flex items-center gap-1.5 text-rose-500 font-bold text-[10px] uppercase">
                                <Heart size={12} fill="currentColor" /> Favorito
                              </span>
                            ) : (
                              <span className="text-slate-300 text-[10px] font-bold uppercase">Standard</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => deleteDestination(dest.id)}
                              className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                            >
                              <Trash size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Analysis Tab */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
                <Activity size={200} className="absolute -top-10 -right-10 opacity-5 pointer-events-none rotate-12" />
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-blue-600/20 p-2.5 rounded-2xl border border-blue-500/20">
                      <Activity size={24} className="text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-2xl tracking-tight">Módulo de Inferência</h3>
                      <p className="text-blue-200 text-sm font-medium">Algoritmo de análise estatística baseado em dados de rede.</p>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/5 p-6 rounded-3xl mb-8">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-blue-300">Diretriz de Consulta Analítica</h4>
                    <pre className="text-[13px] font-mono whitespace-pre-wrap text-blue-100">
                      "Utilizando a base de dados relacional: Identificar padrões para a categoria [ {filterType || 'TODOS'} ]..."
                    </pre>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 items-center">
                    <button 
                      onClick={runAnalyticalInference}
                      disabled={isProcessing}
                      className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center gap-3 disabled:opacity-50"
                    >
                      {isProcessing ? <RefreshCw className="animate-spin" size={20} /> : <Activity size={20} />}
                      Executar Análise de Dados
                    </button>
                    {analyticsResult && (
                      <button onClick={() => setAnalyticsResult(null)} className="text-white/40 hover:text-white font-bold text-sm">
                        Limpar Buffer
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {analyticsResult && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm"
                  >
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <ShieldCheck size={16} className="text-green-500" /> Resultado de Processamento Verificado
                    </h3>
                    <p className="text-slate-700 text-lg leading-relaxed font-medium mb-6">
                      "{analyticsResult}"
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-8">
                      {destinations.slice(0, 3).map((d, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 font-bold border border-slate-200 shadow-sm">
                            {i + 1}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 text-sm">{d.name}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase">{d.type} • {d.location}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-slate-900 rounded-[32px] p-6 text-emerald-400 font-mono text-[13px] shadow-2xl border border-slate-800">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-slate-800"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-800"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-800"></div>
                  </div>
                  <span className="text-slate-500 font-bold text-[11px] ml-2 tracking-widest">DEBUGGER ENGINE v1.2</span>
                </div>
                <div className="text-slate-600 text-[11px] uppercase tracking-widest font-bold">Node Runtime 20.x</div>
              </div>
              <div className="space-y-1 opacity-80">
                <p><span className="text-slate-500">[{new Date().toISOString().slice(0,19)}]</span> <span className="text-blue-400">INFO</span>: Initializing Database Connection...</p>
                <p><span className="text-slate-500">[{new Date().toISOString().slice(0,19)}]</span> <span className="text-emerald-500">SUCCESS</span>: Prisma Client connected to dev.db</p>
                <p><span className="text-slate-500">[{new Date().toISOString().slice(0,19)}]</span> <span className="text-blue-400">INFO</span>: Express Server listening on port 3000</p>
                <p><span className="text-slate-500">[{new Date().toISOString().slice(0,19)}]</span> <span className="text-yellow-400">GET</span>: /api/destinations - 200 (OK)</p>
                {destinations.length > 0 && <p><span className="text-slate-500">[{new Date().toISOString().slice(0,19)}]</span> <span className="text-indigo-400">LOG</span>: Returned {destinations.length} objects from table 'Destination'</p>}
                <p className="animate-pulse">_</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal Acadêmico de Cadastro */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="bg-slate-50 p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-800">Adicionar Novo Destino</h2>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Entrada de Dados • SQL INSERT</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <Plus className="rotate-45" size={24} />
                </button>
              </div>

              <form onSubmit={createDestination} className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nome do Local</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-all text-sm"
                    value={newDest.name}
                    onChange={e => setNewDest({ ...newDest, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Localização</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-all text-sm"
                      value={newDest.location}
                      onChange={e => setNewDest({ ...newDest, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tipo</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-all text-sm"
                      value={newDest.type}
                      onChange={e => setNewDest({ ...newDest, type: e.target.value })}
                    >
                      <option value="praia">Praia</option>
                      <option value="montanha">Montanha</option>
                      <option value="cidade">Cidade</option>
                      <option value="natureza">Natureza</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Descrição Acadêmica/Técnica</label>
                  <textarea 
                    required
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-all text-sm resize-none"
                    value={newDest.description}
                    onChange={e => setNewDest({ ...newDest, description: e.target.value })}
                  />
                </div>

                <div className="flex gap-3 pt-6">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-3 border border-slate-200 rounded-2xl text-xs font-bold uppercase text-slate-500 hover:bg-slate-50"
                  >
                    Descartar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-2xl text-xs font-bold uppercase shadow-lg shadow-blue-200 hover:bg-blue-700"
                  >
                    Confirmar Registro
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
