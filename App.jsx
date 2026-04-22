import React, { useState, useRef } from 'react';
import { FileText, Plus, Trash2, Download, Sparkles, Globe, LogOut, ChevronRight, Camera, Edit2, Eye, Settings } from 'lucide-react';

const translations = {
  en: {
    appName: 'ResumeFlow', tagline: 'Design, Build, Impress',
    login: 'Sign In', signup: 'Create Account', email: 'Email', password: 'Password', name: 'Full Name',
    personalInfo: 'Personal Information', profession: 'Job Title', phone: 'Phone Number', address: 'Location',
    summary: 'Professional Summary', experience: 'Experience', education: 'Education', skills: 'Skills',
    languages: 'Languages', company: 'Company', role: 'Position', duration: 'Duration', description: 'Description',
    institution: 'School/University', degree: 'Degree', year: 'Year', addExp: 'Add Experience', addEdu: 'Add Education',
    addSkill: 'Add Skill', download: 'Download PDF', aiHelp: 'AI Write', chooseTemplate: 'Choose Template',
    preview: 'Preview', edit: 'Edit', logout: 'Logout', welcome: 'Welcome', settings: 'Settings', noAccount: "Don't have account?",
    haveAccount: 'Have account?',
  },
  ml: {
    appName: 'ResumeFlow', tagline: 'Design, Build, Impress',
    login: 'Login', signup: 'Account Create', email: 'Email', password: 'Password', name: 'Muzhuvan Per',
    personalInfo: 'Personal Info', profession: 'Job Title', phone: 'Phone', address: 'Location',
    summary: 'Summary', experience: 'Experience', education: 'Education', skills: 'Skills',
    languages: 'Languages', company: 'Company', role: 'Position', duration: 'Kalaavadhi', description: 'Details',
    institution: 'School', degree: 'Degree', year: 'Year', addExp: 'Cherkku', addEdu: 'Cherkku',
    addSkill: 'Cherkku', download: 'Download PDF', aiHelp: 'AI Write', chooseTemplate: 'Template',
    preview: 'Preview', edit: 'Edit', logout: 'Logout', welcome: 'Welcome', settings: 'Settings', noAccount: 'Account illae?',
    haveAccount: 'Account undo?',
  },
};

const emptyData = {
  name: '', profession: '', email: '', phone: '', address: '', photo: '', summary: '',
  experience: [], education: [], skills: [], languages: []
};

export default function App() {
  const [lang, setLang] = useState('en');
  const [users, setUsers] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [authError, setAuthError] = useState('');
  const [data, setData] = useState(emptyData);
  const [template, setTemplate] = useState('minimal');
  const [view, setView] = useState('edit');
  const [aiLoading, setAiLoading] = useState(false);
  const cvRef = useRef(null);

  const t = translations[lang];

  // ===== AUTH =====
  const handleAuth = () => {
    setAuthError('');
    if (authMode === 'signup') {
      if (!authForm.email || !authForm.password || !authForm.name) {
        setAuthError('All fields required');
        return;
      }
      if (users[authForm.email]) {
        setAuthError('Account already exists');
        return;
      }
      const newUsers = {
        ...users,
        [authForm.email]: {
          password: authForm.password,
          name: authForm.name,
          data: { ...emptyData, name: authForm.name, email: authForm.email }
        }
      };
      setUsers(newUsers);
      setCurrentUser(authForm.email);
      setData(newUsers[authForm.email].data);
    } else {
      if (!users[authForm.email] || users[authForm.email].password !== authForm.password) {
        setAuthError('Invalid email or password');
        return;
      }
      setCurrentUser(authForm.email);
      setData(users[authForm.email].data);
    }
    setAuthForm({ email: '', password: '', name: '' });
  };

  const logout = () => {
    if (currentUser) {
      setUsers({ ...users, [currentUser]: { ...users[currentUser], data } });
    }
    setCurrentUser(null);
    setData(emptyData);
  };

  // ===== DATA MANIPULATION =====
  const update = (field, value) => setData({ ...data, [field]: value });
  const addItem = (field, item) => setData({ ...data, [field]: [...data[field], item] });
  const removeItem = (field, idx) => setData({ ...data, [field]: data[field].filter((_, i) => i !== idx) });
  const updateItem = (field, idx, newItem) => {
    const arr = [...data[field]];
    arr[idx] = newItem;
    setData({ ...data, [field]: arr });
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => update('photo', ev.target.result);
    reader.readAsDataURL(file);
  };

  // ===== AI SUGGESTIONS =====
  const getAISummary = async () => {
    if (!data.profession) {
      alert('Please enter your job title first');
      return;
    }
    setAiLoading(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 300,
          messages: [{
            role: "user",
            content: `Write a compelling professional summary for a resume. Job title: ${data.profession}. ${data.experience.length ? 'Experience: ' + data.experience.map(e => `${e.role} at ${e.company}`).join(', ') : ''} Keep it 2-3 sentences, professional and impactful. Return only the summary text.`
          }]
        })
      });
      const result = await response.json();
      const text = result.content.map(c => c.text || '').join('').trim();
      update('summary', text);
    } catch (err) {
      alert('Error generating summary');
    }
    setAiLoading(false);
  };

  // ===== PDF DOWNLOAD =====
  const downloadPDF = () => {
    const content = cvRef.current;
    if (!content) return;
    const printWindow = window.open('', '', 'width=900,height=1200');
    printWindow.document.write(`
      <html><head><title>${data.name || 'Resume'}</title>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; }
        @page { size: A4; margin: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        ${document.querySelector('style')?.innerHTML || ''}
      </style></head><body>${content.outerHTML}</body></html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  // ===== RENDER =====
  if (!currentUser) {
    return <AuthScreen t={t} authMode={authMode} setAuthMode={setAuthMode} authForm={authForm} setAuthForm={setAuthForm} handleAuth={handleAuth} authError={authError} lang={lang} setLang={setLang} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <style>{styles}</style>

      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{t.appName}</h1>
            <p className="text-xs text-slate-500">{t.tagline}</p>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="px-3 py-1.5 text-sm bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English</option>
              <option value="ml">Malayalam</option>
            </select>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={16} /> {t.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-12">
        {/* TABS */}
        <div className="max-w-7xl mx-auto px-6 mb-8">
          <div className="flex gap-2 bg-white rounded-lg p-1 w-fit shadow-sm">
            {[
              { id: 'edit', label: t.edit, icon: Edit2 },
              { id: 'template', label: t.chooseTemplate, icon: FileText },
              { id: 'preview', label: t.preview, icon: Eye },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setView(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all ${
                    view === tab.id
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon size={16} /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENT */}
        <div className="max-w-7xl mx-auto px-6">
          {view === 'edit' && (
            <EditorPanel t={t} data={data} update={update} addItem={addItem} removeItem={removeItem} updateItem={updateItem} handlePhoto={handlePhoto} getAISummary={getAISummary} aiLoading={aiLoading} />
          )}

          {view === 'template' && (
            <TemplatePicker template={template} setTemplate={setTemplate} />
          )}

          {view === 'preview' && (
            <div className="flex flex-col items-center gap-6">
              <button
                onClick={downloadPDF}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all font-medium"
              >
                <Download size={18} /> {t.download}
              </button>

              <div className="bg-white rounded-xl shadow-xl overflow-hidden" style={{ width: '210mm', maxHeight: '80vh', overflow: 'auto' }}>
                <div ref={cvRef} style={{ width: '210mm', minHeight: '297mm', background: 'white' }}>
                  {renderTemplate(template, data, t)}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// ============ AUTH SCREEN ============
function AuthScreen({ t, authMode, setAuthMode, authForm, setAuthForm, handleAuth, authError, lang, setLang }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <style>{styles}</style>

      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-block mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
                <FileText className="text-white" size={24} />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{t.appName}</h1>
            <p className="text-sm text-slate-500 mt-2">{t.tagline}</p>
          </div>

          {/* Form */}
          <div className="space-y-4 mb-6">
            {authMode === 'signup' && (
              <input
                type="text"
                placeholder={t.name}
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm"
              />
            )}
            <input
              type="email"
              placeholder={t.email}
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm"
            />
            <input
              type="password"
              placeholder={t.password}
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm"
            />
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {authError}
            </div>
          )}

          <button
            onClick={handleAuth}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            {authMode === 'login' ? t.login : t.signup}
            <ChevronRight size={16} />
          </button>

          <div className="mt-6 pt-6 border-t border-slate-200 text-center text-sm">
            <p className="text-slate-600">
              {authMode === 'login' ? t.noAccount : t.haveAccount}{' '}
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="text-blue-600 font-semibold hover:text-cyan-600 transition-colors"
              >
                {authMode === 'login' ? t.signup : t.login}
              </button>
            </p>
          </div>

          {/* Language selector */}
          <div className="mt-6 flex gap-2 justify-center">
            <button onClick={() => setLang('en')} className={`px-3 py-1 text-xs rounded ${lang === 'en' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>EN</button>
            <button onClick={() => setLang('ml')} className={`px-3 py-1 text-xs rounded ${lang === 'ml' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>ML</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ EDITOR PANEL ============
function EditorPanel({ t, data, update, addItem, removeItem, updateItem, handlePhoto, getAISummary, aiLoading }) {
  return (
    <div className="space-y-6">
      {/* Personal Info Card */}
      <Card>
        <div className="flex items-start gap-6">
          <label className="cursor-pointer group">
            <div className="w-32 h-32 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden border-2 border-slate-300 group-hover:border-blue-500 transition-colors">
              {data.photo ? (
                <img src={data.photo} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <Camera size={40} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
              )}
            </div>
            <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            <p className="text-xs text-slate-500 mt-2 text-center font-medium">Click to upload</p>
          </label>

          <div className="flex-1 space-y-4">
            <FormField label={t.name} value={data.name} onChange={(v) => update('name', v)} placeholder="John Doe" />
            <FormField label={t.profession} value={data.profession} onChange={(v) => update('profession', v)} placeholder="Product Designer" />
            <div className="grid grid-cols-2 gap-4">
              <FormField label={t.email} value={data.email} onChange={(v) => update('email', v)} placeholder="john@example.com" />
              <FormField label={t.phone} value={data.phone} onChange={(v) => update('phone', v)} placeholder="+1 (555) 000-0000" />
            </div>
            <FormField label={t.address} value={data.address} onChange={(v) => update('address', v)} placeholder="San Francisco, CA" />
          </div>
        </div>
      </Card>

      {/* Professional Summary */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">{t.summary}</h3>
          <button
            onClick={getAISummary}
            disabled={aiLoading}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all disabled:opacity-50"
          >
            <Sparkles size={14} /> {aiLoading ? 'Writing...' : t.aiHelp}
          </button>
        </div>
        <textarea
          value={data.summary}
          onChange={(e) => update('summary', e.target.value)}
          rows={5}
          placeholder="Experienced professional with a proven track record of..."
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm resize-none"
        />
      </Card>

      {/* Experience */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">{t.experience}</h3>
          <button
            onClick={() => addItem('experience', { company: '', role: '', duration: '', description: '' })}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Plus size={16} /> {t.addExp}
          </button>
        </div>
        <div className="space-y-4">
          {data.experience.map((exp, i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-lg border border-slate-200 group hover:border-blue-300 transition-colors">
              <div className="flex justify-between mb-3">
                <div className="flex-1 space-y-3">
                  <FormField label={t.company} value={exp.company} onChange={(v) => updateItem('experience', i, { ...exp, company: v })} placeholder="Tech Company Inc." small />
                  <FormField label={t.role} value={exp.role} onChange={(v) => updateItem('experience', i, { ...exp, role: v })} placeholder="Senior Designer" small />
                  <FormField label={t.duration} value={exp.duration} onChange={(v) => updateItem('experience', i, { ...exp, duration: v })} placeholder="Jan 2020 - Present" small />
                </div>
                <button
                  onClick={() => removeItem('experience', i)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-red-600 hover:bg-red-50 rounded transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                value={exp.description}
                onChange={(e) => updateItem('experience', i, { ...exp, description: e.target.value })}
                placeholder="Describe your responsibilities and achievements..."
                rows={2}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
          {data.experience.length === 0 && <p className="text-sm text-slate-500 italic">No experience added yet</p>}
        </div>
      </Card>

      {/* Education */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">{t.education}</h3>
          <button
            onClick={() => addItem('education', { institution: '', degree: '', year: '' })}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Plus size={16} /> {t.addEdu}
          </button>
        </div>
        <div className="space-y-4">
          {data.education.map((edu, i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-lg border border-slate-200 group hover:border-blue-300 transition-colors">
              <div className="flex gap-3">
                <div className="flex-1 space-y-3">
                  <FormField label={t.institution} value={edu.institution} onChange={(v) => updateItem('education', i, { ...edu, institution: v })} placeholder="University Name" small />
                  <FormField label={t.degree} value={edu.degree} onChange={(v) => updateItem('education', i, { ...edu, degree: v })} placeholder="Bachelor of Science" small />
                  <FormField label={t.year} value={edu.year} onChange={(v) => updateItem('education', i, { ...edu, year: v })} placeholder="2020" small />
                </div>
                <button
                  onClick={() => removeItem('education', i)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-red-600 hover:bg-red-50 rounded transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {data.education.length === 0 && <p className="text-sm text-slate-500 italic">No education added yet</p>}
        </div>
      </Card>

      {/* Skills */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">{t.skills}</h3>
          <button
            onClick={() => {
              const skill = prompt('Enter skill:');
              if (skill && skill.trim()) addItem('skills', skill.trim());
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Plus size={16} /> {t.addSkill}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.skills.map((skill, i) => (
            <span key={i} className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium group hover:bg-blue-200 transition-colors">
              {skill}
              <button onClick={() => removeItem('skills', i)} className="opacity-0 group-hover:opacity-100">
                <Trash2 size={12} />
              </button>
            </span>
          ))}
          {data.skills.length === 0 && <p className="text-sm text-slate-500 italic">No skills added</p>}
        </div>
      </Card>

      {/* Languages */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Globe size={16} /> {t.languages}</h3>
          <button
            onClick={() => {
              const lang = prompt('Enter language (e.g., English - Fluent):');
              if (lang && lang.trim()) addItem('languages', lang.trim());
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Plus size={16} /> Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.languages.map((lang, i) => (
            <span key={i} className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-white rounded-full text-sm font-medium group hover:bg-slate-800 transition-colors">
              {lang}
              <button onClick={() => removeItem('languages', i)} className="opacity-0 group-hover:opacity-100">
                <Trash2 size={12} />
              </button>
            </span>
          ))}
          {data.languages.length === 0 && <p className="text-sm text-slate-500 italic">No languages added</p>}
        </div>
      </Card>
    </div>
  );
}

function Card({ children }) {
  return <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">{children}</div>;
}

function FormField({ label, value, onChange, placeholder, small = false }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all ${small ? 'text-sm' : ''}`}
      />
    </div>
  );
}

// ============ TEMPLATE PICKER ============
function TemplatePicker({ template, setTemplate }) {
  const templates = [
    { id: 'minimal', name: 'Minimal', desc: 'Clean and simple, perfect for any industry', color: 'from-slate-400 to-slate-500' },
    { id: 'modern', name: 'Modern', desc: 'Contemporary blue design with elegant accents', color: 'from-blue-400 to-cyan-500' },
    { id: 'executive', name: 'Executive', desc: 'Professional dark theme for leaders', color: 'from-slate-600 to-slate-800' },
    { id: 'creative', name: 'Creative', desc: 'Colorful and dynamic for creative roles', color: 'from-purple-400 to-pink-500' },
    { id: 'classic', name: 'Classic', desc: 'Traditional and timeless design', color: 'from-amber-600 to-amber-700' },
    { id: 'tech', name: 'Tech', desc: 'Monospace design for engineers and developers', color: 'from-emerald-500 to-teal-600' },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {templates.map(tmpl => (
        <button
          key={tmpl.id}
          onClick={() => setTemplate(tmpl.id)}
          className={`overflow-hidden rounded-xl transition-all transform hover:scale-105 ${
            template === tmpl.id ? 'ring-2 ring-blue-600 shadow-xl' : 'shadow-md hover:shadow-lg'
          }`}
        >
          <div className={`h-32 bg-gradient-to-br ${tmpl.color} relative`}>
            {template === tmpl.id && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <ChevronRight className="text-blue-600" size={20} />
                </div>
              </div>
            )}
          </div>
          <div className="bg-white p-4">
            <h4 className="font-bold text-slate-900">{tmpl.name}</h4>
            <p className="text-xs text-slate-600 mt-1">{tmpl.desc}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

// ============ CV TEMPLATES ============
function renderTemplate(id, d, t) {
  const templates = {
    minimal: MinimalTemplate,
    modern: ModernTemplate,
    executive: ExecutiveTemplate,
    creative: CreativeTemplate,
    classic: ClassicTemplate,
    tech: TechTemplate,
  };
  const Tmpl = templates[id] || ModernTemplate;
  return <Tmpl d={d} />;
}

// Template 1: Minimal
function MinimalTemplate({ d }) {
  return (
    <div style={{ padding: '60px 50px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', color: '#1f2937' }}>
      <div style={{ marginBottom: 50 }}>
        <h1 style={{ fontSize: 42, fontWeight: 700, margin: '0 0 10px', letterSpacing: '-0.02em' }}>{d.name || 'Your Name'}</h1>
        <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>{d.profession}</p>
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 8 }}>
          {d.email && <span>{d.email}</span>}
          {d.phone && <span> · {d.phone}</span>}
          {d.address && <span> · {d.address}</span>}
        </div>
      </div>

      {d.summary && (
        <div style={{ marginBottom: 40, fontSize: 13, lineHeight: 1.7, color: '#374151' }}>
          {d.summary}
        </div>
      )}

      {d.experience.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, color: '#111827', borderBottom: '2px solid #e5e7eb', paddingBottom: 8 }}>
            Experience
          </h2>
          {d.experience.map((e, i) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <strong style={{ fontSize: 13 }}>{e.role}</strong>
                <span style={{ fontSize: 11, color: '#6b7280' }}>{e.duration}</span>
              </div>
              <div style={{ fontSize: 12, color: '#4b5563', marginBottom: 4 }}>{e.company}</div>
              {e.description && <div style={{ fontSize: 12, lineHeight: 1.6, color: '#374151' }}>{e.description}</div>}
            </div>
          ))}
        </div>
      )}

      {d.education.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, color: '#111827', borderBottom: '2px solid #e5e7eb', paddingBottom: 8 }}>
            Education
          </h2>
          {d.education.map((e, i) => (
            <div key={i} style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: 13 }}>{e.degree}</strong>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{e.institution}</div>
              </div>
              <span style={{ fontSize: 11, color: '#6b7280' }}>{e.year}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        {d.skills.length > 0 && (
          <div>
            <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, color: '#111827', borderBottom: '2px solid #e5e7eb', paddingBottom: 8 }}>
              Skills
            </h2>
            <div style={{ fontSize: 12, lineHeight: 2 }}>
              {d.skills.map((s, i) => (
                <div key={i}>{s}</div>
              ))}
            </div>
          </div>
        )}
        {d.languages.length > 0 && (
          <div>
            <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, color: '#111827', borderBottom: '2px solid #e5e7eb', paddingBottom: 8 }}>
              Languages
            </h2>
            <div style={{ fontSize: 12, lineHeight: 2 }}>
              {d.languages.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Template 2: Modern
function ModernTemplate({ d }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', minHeight: '297mm' }}>
      <div style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)', padding: 50, color: 'white', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
        {d.photo && (
          <img src={d.photo} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 12, marginBottom: 30, border: '4px solid rgba(255,255,255,0.3)' }} alt="" />
        )}
        <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16, opacity: 0.9 }}>Contact</h3>
        <div style={{ fontSize: 11, lineHeight: 2, marginBottom: 30, opacity: 0.95 }}>
          {d.email && <div>{d.email}</div>}
          {d.phone && <div>{d.phone}</div>}
          {d.address && <div>{d.address}</div>}
        </div>

        {d.skills.length > 0 && (
          <div>
            <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 12, opacity: 0.9 }}>Skills</h3>
            <div style={{ fontSize: 10, lineHeight: 1.8 }}>
              {d.skills.map((s, i) => (
                <div key={i} style={{ marginBottom: 4 }}>▸ {s}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ padding: 50, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', color: '#1f2937' }}>
        <h1 style={{ fontSize: 40, fontWeight: 700, margin: '0 0 8px', color: '#0ea5e9' }}>{d.name || 'Your Name'}</h1>
        <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 24 }}>{d.profession}</p>

        {d.summary && (
          <div style={{ fontSize: 12, lineHeight: 1.8, marginBottom: 30, color: '#374151' }}>
            {d.summary}
          </div>
        )}

        {d.experience.length > 0 && (
          <div style={{ marginBottom: 30 }}>
            <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, color: '#0ea5e9', paddingBottom: 8, borderBottom: '2px solid #cffafe' }}>
              Experience
            </h2>
            {d.experience.map((e, i) => (
              <div key={i} style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong style={{ fontSize: 12 }}>{e.role}</strong>
                  <span style={{ fontSize: 10, color: '#6b7280' }}>{e.duration}</span>
                </div>
                <div style={{ fontSize: 11, color: '#0ea5e9', fontWeight: 600, marginBottom: 6 }}>{e.company}</div>
                {e.description && <div style={{ fontSize: 11, lineHeight: 1.6, color: '#374151' }}>{e.description}</div>}
              </div>
            ))}
          </div>
        )}

        {d.education.length > 0 && (
          <div>
            <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, color: '#0ea5e9', paddingBottom: 8, borderBottom: '2px solid #cffafe' }}>
              Education
            </h2>
            {d.education.map((e, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <strong style={{ fontSize: 12 }}>{e.degree}</strong>
                <div style={{ fontSize: 11, color: '#6b7280' }}>{e.institution} • {e.year}</div>
              </div>
            ))}
          </div>
        )}

        {d.languages.length > 0 && (
          <div style={{ marginTop: 30 }}>
            <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10, color: '#0ea5e9' }}>Languages</h3>
            <div style={{ fontSize: 11 }}>
              {d.languages.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Template 3: Executive
function ExecutiveTemplate({ d }) {
  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', color: '#1f2937' }}>
      <div style={{ background: '#1f2937', color: 'white', padding: '50px', display: 'flex', gap: 30 }}>
        {d.photo && (
          <img src={d.photo} style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }} alt="" />
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 48, fontWeight: 700, margin: 0 }}>{d.name || 'Your Name'}</h1>
          <div style={{ height: 4, width: 60, background: '#f59e0b', margin: '12px 0 16px' }} />
          <p style={{ fontSize: 16, color: '#d1d5db', margin: 0 }}>{d.profession}</p>
          <div style={{ fontSize: 12, marginTop: 12, color: '#9ca3af' }}>
            {d.email && <span>{d.email} · </span>}
            {d.phone && <span>{d.phone} · </span>}
            {d.address && <span>{d.address}</span>}
          </div>
        </div>
      </div>

      <div style={{ padding: '50px' }}>
        {d.summary && (
          <div style={{ fontSize: 13, lineHeight: 1.8, marginBottom: 40, fontStyle: 'italic', color: '#374151' }}>
            "{d.summary}"
          </div>
        )}

        {d.experience.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20, color: '#1f2937', borderBottom: '3px solid #f59e0b', paddingBottom: 10 }}>
              Experience
            </h2>
            {d.experience.map((e, i) => (
              <div key={i} style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <strong style={{ fontSize: 13, color: '#1f2937' }}>{e.role}</strong>
                  <span style={{ fontSize: 11, color: '#6b7280' }}>{e.duration}</span>
                </div>
                <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 600, marginBottom: 6 }}>{e.company}</div>
                {e.description && <div style={{ fontSize: 12, lineHeight: 1.6, color: '#374151' }}>{e.description}</div>}
              </div>
            ))}
          </div>
        )}

        {d.education.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20, color: '#1f2937', borderBottom: '3px solid #f59e0b', paddingBottom: 10 }}>
              Education
            </h2>
            {d.education.map((e, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <strong style={{ fontSize: 13 }}>{e.degree}</strong> — <span style={{ fontSize: 12, color: '#6b7280' }}>{e.institution} ({e.year})</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          {d.skills.length > 0 && (
            <div>
              <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, color: '#1f2937' }}>Skills</h3>
              <div style={{ fontSize: 12 }}>{d.skills.join(' • ')}</div>
            </div>
          )}
          {d.languages.length > 0 && (
            <div>
              <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, color: '#1f2937' }}>Languages</h3>
              <div style={{ fontSize: 12 }}>
                {d.languages.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Template 4: Creative
function CreativeTemplate({ d }) {
  return (
    <div style={{ padding: '50px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', background: 'linear-gradient(135deg, #f3f4f6 0%, #e0e7ff 100%)' }}>
      <div style={{ background: 'white', padding: 50, borderRadius: 16, boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          {d.photo && (
            <img src={d.photo} style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: '50%', margin: '0 auto', border: '6px solid #ec4899' }} alt="" />
          )}
          <h1 style={{ fontSize: 42, fontWeight: 700, margin: '20px 0 8px', color: '#1f2937' }}>{d.name || 'Your Name'}</h1>
          <p style={{ fontSize: 16, color: '#ec4899', fontStyle: 'italic', margin: 0 }}>{d.profession}</p>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 12 }}>
            {d.email && <span>{d.email}</span>}
            {d.phone && <span> · {d.phone}</span>}
            {d.address && <span> · {d.address}</span>}
          </div>
        </div>

        {d.summary && (
          <div style={{ background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 100%)', padding: 24, borderRadius: 12, marginBottom: 40, fontSize: 13, lineHeight: 1.7, textAlign: 'center', fontStyle: 'italic', color: '#1f2937' }}>
            {d.summary}
          </div>
        )}

        {d.experience.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20, color: '#1f2937', borderBottom: '3px solid #ec4899', paddingBottom: 10 }}>
              💼 Experience
            </h2>
            {d.experience.map((e, i) => (
              <div key={i} style={{ marginBottom: 20, padding: 16, background: '#fef2f2', borderRadius: 8, borderLeft: '4px solid #ec4899' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong style={{ fontSize: 13 }}>{e.role}</strong>
                  <span style={{ fontSize: 11, color: '#6b7280' }}>{e.duration}</span>
                </div>
                <div style={{ fontSize: 12, color: '#ec4899', fontWeight: 600, marginBottom: 6 }}>{e.company}</div>
                {e.description && <div style={{ fontSize: 12, lineHeight: 1.6, color: '#374151' }}>{e.description}</div>}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
          {d.education.length > 0 && (
            <div>
              <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, color: '#1f2937', borderBottom: '3px solid #ec4899', paddingBottom: 8 }}>
                🎓 Education
              </h2>
              {d.education.map((e, i) => (
                <div key={i} style={{ marginBottom: 12, fontSize: 12 }}>
                  <strong>{e.degree}</strong>
                  <div style={{ color: '#6b7280' }}>{e.institution} • {e.year}</div>
                </div>
              ))}
            </div>
          )}
          {d.skills.length > 0 && (
            <div>
              <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, color: '#1f2937', borderBottom: '3px solid #ec4899', paddingBottom: 8 }}>
                ⚡ Skills
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {d.skills.map((s, i) => (
                  <span key={i} style={{ fontSize: 11, padding: '6px 12px', background: '#fce7f3', color: '#be123c', borderRadius: 20, fontWeight: 600 }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {d.languages.length > 0 && (
          <div style={{ marginTop: 30 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, color: '#1f2937', borderBottom: '3px solid #ec4899', paddingBottom: 8 }}>
              🌐 Languages
            </h3>
            <div style={{ fontSize: 12 }}>{d.languages.join(' • ')}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// Template 5: Classic
function ClassicTemplate({ d }) {
  return (
    <div style={{ padding: '60px 50px', fontFamily: '"Times New Roman", serif', color: '#1f2937' }}>
      <div style={{ textAlign: 'center', borderBottom: '3px solid #1f2937', paddingBottom: 20, marginBottom: 30 }}>
        {d.photo && (
          <img src={d.photo} style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: '50%', margin: '0 auto 16px', border: '3px solid #1f2937' }} alt="" />
        )}
        <h1 style={{ fontSize: 38, fontWeight: 700, margin: '0 0 8px', letterSpacing: '0.05em' }}>{d.name || 'Your Name'}</h1>
        <p style={{ fontSize: 14, fontStyle: 'italic', color: '#6b7280', margin: 0 }}>{d.profession}</p>
        <div style={{ fontSize: 12, marginTop: 12, color: '#4b5563' }}>
          {d.email && <span>{d.email}</span>}
          {d.phone && <span> | {d.phone}</span>}
          {d.address && <span> | {d.address}</span>}
        </div>
      </div>

      {d.summary && (
        <div style={{ marginBottom: 32, fontSize: 13, lineHeight: 1.8, textAlign: 'justify', color: '#374151' }}>
          {d.summary}
        </div>
      )}

      {d.experience.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16, textAlign: 'center', borderBottom: '1px solid #1f2937', paddingBottom: 8 }}>
            Experience
          </h2>
          {d.experience.map((e, i) => (
            <div key={i} style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <strong style={{ fontSize: 13 }}>{e.role}</strong>, <em>{e.company}</em>
                </div>
                <span style={{ fontSize: 11 }}>{e.duration}</span>
              </div>
              {e.description && <div style={{ fontSize: 12, marginTop: 4, lineHeight: 1.6, textAlign: 'justify', color: '#374151' }}>{e.description}</div>}
            </div>
          ))}
        </div>
      )}

      {d.education.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16, textAlign: 'center', borderBottom: '1px solid #1f2937', paddingBottom: 8 }}>
            Education
          </h2>
          {d.education.map((e, i) => (
            <div key={i} style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>{e.degree}</strong>, <em>{e.institution}</em>
              </div>
              <span style={{ fontSize: 11 }}>{e.year}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
        {d.skills.length > 0 && (
          <div>
            <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, borderBottom: '1px solid #1f2937', paddingBottom: 6 }}>
              Skills
            </h3>
            <div style={{ fontSize: 12 }}>{d.skills.join(' • ')}</div>
          </div>
        )}
        {d.languages.length > 0 && (
          <div>
            <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, borderBottom: '1px solid #1f2937', paddingBottom: 6 }}>
              Languages
            </h3>
            <div style={{ fontSize: 12 }}>{d.languages.join(' • ')}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// Template 6: Tech
function TechTemplate({ d }) {
  return (
    <div style={{ padding: '40px', fontFamily: '"Courier New", monospace', fontSize: 11, lineHeight: 1.8, color: '#1f2937', background: '#f9fafb' }}>
      <div style={{ marginBottom: 30, paddingBottom: 20, borderBottom: '2px dashed #d1d5db' }}>
        <div style={{ color: '#6b7280', fontSize: 10 }}>{'$ whoami'}</div>
        <h1 style={{ fontSize: 32, fontWeight: 700, margin: '8px 0', color: '#059669' }}>{d.name || 'username'}</h1>
        <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 12 }}>{'// ' + (d.profession || 'developer')}</div>
        <div style={{ fontSize: 10, color: '#6b7280' }}>
          {d.email && <div>{'📧 ' + d.email}</div>}
          {d.phone && <div>{'📱 ' + d.phone}</div>}
          {d.address && <div>{'📍 ' + d.address}</div>}
        </div>
      </div>

      {d.summary && (
        <div style={{ marginBottom: 30 }}>
          <div style={{ color: '#059669', fontSize: 10, marginBottom: 8 }}>{'/* summary */'}</div>
          <div style={{ color: '#374151', fontSize: 11 }}>{"  " + d.summary}</div>
        </div>
      )}

      {d.experience.length > 0 && (
        <div style={{ marginBottom: 30 }}>
          <div style={{ color: '#059669', fontSize: 10, marginBottom: 12, fontWeight: 'bold' }}>{'## EXPERIENCE'}</div>
          {d.experience.map((e, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div>▸ <strong>{e.role}</strong> @ {e.company} <span style={{ color: '#6b7280' }}>[ {e.duration} ]</span></div>
              {e.description && <div style={{ paddingLeft: 16, color: '#6b7280', fontSize: 10 }}>{'→ ' + e.description}</div>}
            </div>
          ))}
        </div>
      )}

      {d.education.length > 0 && (
        <div style={{ marginBottom: 30 }}>
          <div style={{ color: '#059669', fontSize: 10, marginBottom: 12, fontWeight: 'bold' }}>{'## EDUCATION'}</div>
          {d.education.map((e, i) => (
            <div key={i}>
              ▸ {e.degree} · {e.institution} <span style={{ color: '#6b7280' }}>[ {e.year} ]</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
        {d.skills.length > 0 && (
          <div>
            <div style={{ color: '#059669', fontSize: 10, marginBottom: 10, fontWeight: 'bold' }}>{'## SKILLS'}</div>
            <div style={{ color: '#374151' }}>
              [<span style={{ color: '#059669' }}>{d.skills.join(', ')}</span>]
            </div>
          </div>
        )}
        {d.languages.length > 0 && (
          <div>
            <div style={{ color: '#059669', fontSize: 10, marginBottom: 10, fontWeight: 'bold' }}>{'## LANGUAGES'}</div>
            {d.languages.map((l, i) => (
              <div key={i}>▸ {l}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ GLOBAL STYLES ============
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
    background: linear-gradient(135deg, #f3f4f6 0%, #e0e7ff 100%);
    color: #1f2937;
  }

  input, textarea, select {
    font-family: inherit;
  }

  button {
    cursor: pointer;
    border: none;
    font-family: inherit;
  }

  /* Scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }

  /* Animations */
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-slide-up {
    animation: slideUp 0.5s ease-out;
  }
`;
