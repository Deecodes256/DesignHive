import '../styles/SignUpPage.css'

export default function SubmitButton({ disabled, children }) {
  return (
    <button type="submit" className="submit-btn" disabled={disabled}>
      {children}
    </button>
  )
}