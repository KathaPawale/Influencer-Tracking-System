import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Home,
  Calendar,
  ListTodo,
  BarChart3,
  Users,
  GitBranch,
  Target,
  Settings,
  LogOut,
  Bell,
  Sun,
  Moon,
  Image as ImageIcon,
  Download,
  Zap,
  Palette,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader,
} from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null);
  const [generatedLogo, setGeneratedLogo] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [logoStyle, setLogoStyle] = useState('modern');
  const [logoColor, setLogoColor] = useState('#3B82F6');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Home },
    { id: 'today', name: 'Today', icon: Calendar },
    { id: 'tasks', name: 'Tasks', icon: ListTodo },
    { id: 'board', name: 'Board', icon: BarChart3 },
    { id: 'team', name: 'Team', icon: Users },
    { id: 'timeline', name: 'Timeline', icon: GitBranch },
    { id: 'analytics', name: 'Analytics', icon: Target },
    { id: 'logo-gen', name: 'Logo Generator', icon: Palette },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedLogo(event.target?.result as string);
        toast.success('Logo uploaded successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const generateHDLogo = async () => {
    if (!uploadedLogo) {
      toast.error('Please upload a logo first');
      return;
    }

    setIsGenerating(true);
    try {
      // Simulate HD logo generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create a canvas to generate HD logo
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 2048;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        // Create background
        ctx.fillStyle = logoColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Load and draw uploaded image
        const img = new Image();
        img.onload = () => {
          // Apply filter based on style
          ctx.globalAlpha = 0.9;
          ctx.drawImage(img, 256, 256, 1536, 1536);

          // Add style effects
          switch (logoStyle) {
            case 'gradient':
              const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
              gradient.addColorStop(0, logoColor);
              gradient.addColorStop(1, '#0F172A');
              ctx.fillStyle = gradient;
              ctx.globalAlpha = 0.3;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              break;
            case 'glow':
              ctx.shadowBlur = 50;
              ctx.shadowColor = logoColor;
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
              break;
            case 'neon':
              ctx.strokeStyle = logoColor;
              ctx.lineWidth = 20;
              ctx.globalAlpha = 0.5;
              ctx.strokeRect(100, 100, canvas.width - 200, canvas.height - 200);
              break;
          }

          setGeneratedLogo(canvas.toDataURL('image/png'));
          toast.success('HD logo generated successfully!');
        };
        img.src = uploadedLogo;
      }
    } catch (error) {
      toast.error('Failed to generate logo');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadLogo = () => {
    if (!generatedLogo) {
      toast.error('No logo to download');
      return;
    }

    const link = document.createElement('a');
    link.href = generatedLogo;
    link.download = `logo-hd-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Logo downloaded to your laptop!');
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -250 }}
        animate={{ x: sidebarOpen ? 0 : -250 }}
        transition={{ duration: 0.3 }}
        className={`fixed top-0 left-0 h-screen w-64 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
        } border-r z-40 overflow-y-auto flex flex-col md:static md:translate-x-0`}
      >
        {/* Header */}
        <div className={`p-6 border-b ${darkMode ? 'border-slate-800' : 'border-gray-200'}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-10 h-10 rounded-xl ${darkMode ? 'bg-blue-600' : 'bg-blue-500'} flex items-center justify-center`}>
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold">Impactful</h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>Dashboard</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                whileHover={{ x: 5 }}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeTab === item.id
                    ? darkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : darkMode
                    ? 'hover:bg-slate-800 text-slate-300'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.name}</span>
              </motion.button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={`p-4 border-t ${darkMode ? 'border-slate-800' : 'border-gray-200'}`}>
          <button className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg ${
            darkMode ? 'hover:bg-slate-800' : 'hover:bg-gray-100'
          } transition-colors text-sm`}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Header */}
        <motion.header
          className={`sticky top-0 z-20 ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
          } border-b px-4 sm:px-8 py-4 flex items-center justify-between`}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div>
              <h1 className="text-2xl font-bold">Good afternoon, team!</h1>
              <p className={darkMode ? 'text-slate-400' : 'text-gray-500'}>Friday, 27 February</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg ${darkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className={`p-2 rounded-lg ${darkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-gray-100 hover:bg-gray-200'}`}>
              <Bell size={20} />
            </button>
            <div className={`w-10 h-10 rounded-full ${darkMode ? 'bg-blue-600' : 'bg-blue-500'} flex items-center justify-center text-sm font-bold`}>
              BS
            </div>
          </div>
        </motion.header>

        {/* Content */}
        <main className="p-4 sm:p-8">
          <AnimatePresence mode="wait">
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { icon: Clock, label: 'Due Today', value: '0', color: 'blue' },
                    { icon: AlertCircle, label: 'Overdue', value: '5', color: 'red' },
                    { icon: CheckCircle2, label: 'Completed Today', value: '1', color: 'green' },
                    { icon: AlertCircle, label: 'Blocked Items', value: '1', color: 'orange' },
                  ].map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className={`p-6 rounded-2xl ${
                          darkMode ? 'bg-slate-800' : 'bg-white shadow-md'
                        } border ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                          stat.color === 'blue' ? 'bg-blue-500/20 text-blue-400' :
                          stat.color === 'red' ? 'bg-red-500/20 text-red-400' :
                          stat.color === 'green' ? 'bg-green-500/20 text-green-400' :
                          'bg-orange-500/20 text-orange-400'
                        }`}>
                          <Icon size={24} />
                        </div>
                        <p className={darkMode ? 'text-slate-400' : 'text-gray-600'}>{stat.label}</p>
                        <p className="text-4xl font-bold mt-2">{stat.value}</p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Progress Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-6 rounded-2xl ${
                    darkMode ? 'bg-slate-800' : 'bg-white shadow-md'
                  } border ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Zap className="w-6 h-6 text-blue-500" />
                      <h3 className="text-xl font-bold">Daily Progress</h3>
                    </div>
                    <span className="text-2xl font-bold text-blue-500">0%</span>
                  </div>
                  <div className={`w-full h-2 rounded-full ${darkMode ? 'bg-slate-700' : 'bg-gray-200'} overflow-hidden`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '5%' }}
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                    />
                  </div>
                  <p className={`mt-4 text-sm ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                    1 of 1 tasks completed
                  </p>
                </motion.div>
              </motion.div>
            )}

            {/* Logo Generator Tab */}
            {activeTab === 'logo-gen' && (
              <motion.div
                key="logo-gen"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Upload Section */}
                  <motion.div
                    className={`p-8 rounded-2xl border-2 border-dashed ${
                      darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-gray-300 bg-gray-50'
                    }`}
                  >
                    <h3 className="text-2xl font-bold mb-6">Upload Logo</h3>
                    
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all hover:scale-105 ${
                        darkMode ? 'border-slate-600 hover:border-blue-500' : 'border-gray-300 hover:border-blue-500'
                      }`}
                    >
                      <ImageIcon className="w-16 h-16 mx-auto mb-4 text-blue-500 opacity-50" />
                      <p className="text-lg font-semibold mb-2">Click to upload or drag & drop</p>
                      <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                        PNG, JPG up to 10MB
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {uploadedLogo && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30"
                      >
                        <p className="text-sm text-blue-400 mb-3">✓ Logo uploaded successfully</p>
                        <img
                          src={uploadedLogo}
                          alt="Uploaded"
                          className="max-h-64 mx-auto rounded-lg"
                        />
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Settings Section */}
                  <motion.div className={`p-8 rounded-2xl ${
                    darkMode ? 'bg-slate-800' : 'bg-white shadow-md'
                  } border ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}>
                    <h3 className="text-2xl font-bold mb-6">Customize</h3>

                    <div className="space-y-6">
                      {/* Style */}
                      <div>
                        <label className="block text-sm font-semibold mb-3">Logo Style</label>
                        <div className="grid grid-cols-2 gap-3">
                          {['modern', 'gradient', 'glow', 'neon'].map((style) => (
                            <motion.button
                              key={style}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setLogoStyle(style)}
                              className={`p-3 rounded-lg font-medium capitalize transition-all ${
                                logoStyle === style
                                  ? 'bg-blue-600 text-white'
                                  : darkMode
                                  ? 'bg-slate-700 hover:bg-slate-600'
                                  : 'bg-gray-100 hover:bg-gray-200'
                              }`}
                            >
                              {style}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Color */}
                      <div>
                        <label className="block text-sm font-semibold mb-3">Primary Color</label>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={logoColor}
                            onChange={(e) => setLogoColor(e.target.value)}
                            className="w-16 h-16 rounded-lg cursor-pointer"
                          />
                          <span className="text-sm font-mono">{logoColor}</span>
                        </div>
                      </div>

                      {/* Generate Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={generateHDLogo}
                        disabled={!uploadedLogo || isGenerating}
                        className={`w-full py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                          isGenerating
                            ? 'bg-blue-600 text-white'
                            : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white'
                        }`}
                      >
                        {isGenerating ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity }}
                              className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                            />
                            Generating HD Logo...
                          </>
                        ) : (
                          <>
                            <Palette size={20} />
                            Generate HD Logo
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                </div>

                {/* Preview Section */}
                {generatedLogo && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-8 rounded-2xl ${
                      darkMode ? 'bg-slate-800' : 'bg-white shadow-md'
                    } border ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold">HD Logo Preview</h3>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={downloadLogo}
                        className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold transition-all"
                      >
                        <Download size={20} />
                        Download Logo
                      </motion.button>
                    </div>
                    <div className="flex justify-center p-8 bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl">
                      <img
                        src={generatedLogo}
                        alt="Generated HD Logo"
                        className="max-h-96 rounded-lg shadow-2xl"
                      />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Other Tabs */}
            {['today', 'tasks', 'board', 'team', 'timeline', 'analytics'].includes(activeTab) && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-12 rounded-2xl text-center ${
                  darkMode ? 'bg-slate-800' : 'bg-white shadow-md'
                } border ${darkMode ? 'border-slate-700' : 'border-gray-200'}`}
              >
                <h2 className="text-3xl font-bold mb-4 capitalize">{activeTab} Section</h2>
                <p className={darkMode ? 'text-slate-400' : 'text-gray-600'}>
                  Coming soon... This section is under development.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
