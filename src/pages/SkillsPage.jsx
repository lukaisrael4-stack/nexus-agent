import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadSkills, addSkill, deleteSkill, getSkill, getCategories } from '../services/skillsService';
import { getSkills as getMemorySkills } from '../services/memoryService';

// Icons
const Icons = {
  back: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>,
  add: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-4v-6H5v-4h6V5h4v6h6v4z"/></svg>,
  delete: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  close: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  skill: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
};

function SkillsPage() {
  const navigate = useNavigate();
  const [skills, setSkills] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newSkill, setNewSkill] = useState({ id: '', name: '', category: 'writing', templates: [''] });

  useEffect(() => {
    loadSkills().then(s => {
      setSkills(s);
      getCategories().then(c => setCategories(['writing', 'growth', 'engagement', ...c]));
    });
  }, []);

  const handleDelete = async (id) => {
    if (confirm('Delete this skill?')) {
      await deleteSkill(id);
      setSkills(await loadSkills());
      setSelectedSkill(null);
    }
  };

  const handleAdd = async () => {
    if (!newSkill.id || !newSkill.name) return;
    await addSkill({
      id: newSkill.id.toLowerCase().replace(/\s+/g, '-'),
      name: newSkill.name,
      category: newSkill.category,
      templates: newSkill.templates.filter(t => t.trim()),
      color: '#00F5FF'
    });
    setSkills(await loadSkills());
    setShowAdd(false);
    setNewSkill({ id: '', name: '', category: 'writing', templates: [''] });
  };

  const skillsList = Object.values(skills);

  return (
    <div className="page-container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Skills</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>AI content prompts</p>
        </div>
        <button className="btn-icon" onClick={() => setShowAdd(true)}>
          <Icons.add />
        </button>
      </header>

      {/* Add Skill Modal */}
      {showAdd && (
        <div className="glass card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginBottom: 16 }}>Add New Skill</h3>
          
          <input
            className="input-field"
            placeholder="Skill name"
            value={newSkill.name}
            onChange={e => setNewSkill({ ...newSkill, name: e.target.value, id: e.target.value })}
            style={{ marginBottom: 12 }}
          />
          
          <select
            className="select-field"
            value={newSkill.category}
            onChange={e => setNewSkill({ ...newSkill, category: e.target.value })}
            style={{ marginBottom: 12 }}
          >
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          
          <textarea
            className="input-field"
            placeholder="Templates (one per line)"
            value={newSkill.templates.join('\n')}
            onChange={e => setNewSkill({ ...newSkill, templates: e.target.value.split('\n') })}
            rows={4}
            style={{ marginBottom: 12 }}
          />
          
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" style={{ flex: 1 }} onClick={handleAdd}>Add Skill</button>
            <button className="btn-icon" onClick={() => setShowAdd(false)}><Icons.close /></button>
          </div>
        </div>
      )}

      {/* Skills List */}
      {selectedSkill ? (
        <div className="glass card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3>{selectedSkill.name}</h3>
            <button className="btn-icon" onClick={() => setSelectedSkill(null)}>
              <Icons.back />
            </button>
          </div>
          
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Category: {selectedSkill.category}
          </p>
          
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Templates:</p>
            {selectedSkill.templates?.map((t, i) => (
              <div key={i} style={{ 
                padding: 12, 
                background: 'var(--bg-secondary)', 
                borderRadius: 8, 
                marginBottom: 8,
                fontSize: 13
              }}>
                {t}
              </div>
            ))}
          </div>
          
          <button 
            className="btn-primary" 
            style={{ background: 'var(--error)', color: '#fff' }}
            onClick={() => handleDelete(selectedSkill.id)}
          >
            Delete Skill
          </button>
        </div>
      ) : (
        <>
          {categories.map(cat => {
            const catSkills = skillsList.filter(s => s.category === cat);
            if (catSkills.length === 0) return null;
            
            return (
              <div key={cat} style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 14, textTransform: 'capitalize', color: 'var(--text-secondary)', marginBottom: 12 }}>
                  {cat}
                </h3>
                {catSkills.map(skill => (
                  <div 
                    key={skill.id} 
                    className="glass card"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedSkill(skill)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{skill.name}</h4>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {skill.templates?.length || 0} templates
                        </p>
                      </div>
                      <div style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: skill.color || 'var(--cyan)'
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

export default SkillsPage;