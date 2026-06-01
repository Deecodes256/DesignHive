import '../styles/SignUpPage.css'

export default function RoleSelector({ selected, onSelect, error }) {
  const roles = [
    { value: 'designer', label: 'I’m a Designer', emoji: '🎨' },
    { value: 'client', label: 'I’m a Client', emoji: '💼' }
  ]

  return (
    <div className="form-field">
      <label>I am a…</label>
      <div className="role-options">
        {roles.map(role => (
          <div
            key={role.value}
            className={`role-card ${selected === role.value ? 'selected' : ''}`}
            onClick={() => onSelect(role.value)}
          >
            <span className="role-emoji">{role.emoji}</span>
            <span>{role.label}</span>
          </div>
        ))}
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}