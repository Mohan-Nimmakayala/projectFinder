import { useState, useRef, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { cx, normalizeId } from '../../utils';

export default function SkillPicker({ skills, selected, onChange }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addSkill = (id) => {
    const idText = normalizeId(id);
    const selectedText = selected.map(normalizeId);
    if (!selectedText.includes(idText)) {
      onChange([...selected, id]);
    }
    setQuery('');
    setIsOpen(false);
  };

  const removeSkill = (id) => {
    const idText = normalizeId(id);
    onChange(selected.filter((item) => normalizeId(item) !== idText));
  };

  // Filter skills based on query and exclude already selected ones
  const availableSkills = skills.filter((skill) => {
    const isSelected = selected.map(normalizeId).includes(normalizeId(skill.id));
    const matchesQuery = skill.name.toLowerCase().includes(query.toLowerCase());
    return !isSelected && matchesQuery;
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim() !== '') {
      e.preventDefault();
      // If there's an exact match or just one result, pick it
      const exactMatch = availableSkills.find(s => s.name.toLowerCase() === query.toLowerCase());
      if (exactMatch) {
        addSkill(exactMatch.id);
      } else if (availableSkills.length > 0) {
        addSkill(availableSkills[0].id);
      }
    }
  };

  return (
    <div className="skill-picker-container" ref={containerRef}>
      {/* Selected Chips */}
      {selected.length > 0 && (
        <div className="skill-chips">
          {selected.map((id) => {
            const skillObj = skills.find(s => normalizeId(s.id) === normalizeId(id));
            if (!skillObj) return null;
            return (
              <span className="skill-chip active" key={id}>
                {skillObj.name}
                <button 
                  type="button" 
                  className="chip-remove" 
                  onClick={() => removeSkill(id)}
                  aria-label={`Remove ${skillObj.name}`}
                >
                  <X size={12} />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Autocomplete Input */}
      <div className="skill-input-wrapper">
        <Search size={16} className="input-icon" />
        <input
          type="text"
          className="input skill-input"
          placeholder="Type to search and press Enter to add..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        
        {isOpen && (query || availableSkills.length > 0) && (
          <div className="skill-dropdown">
            {availableSkills.length > 0 ? (
              availableSkills.slice(0, 10).map(skill => (
                <button
                  type="button"
                  key={skill.id}
                  className="skill-dropdown-item"
                  onClick={() => addSkill(skill.id)}
                >
                  {skill.name}
                </button>
              ))
            ) : (
              <div className="skill-dropdown-empty">No matching skills found.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
