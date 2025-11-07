import { Routes, Route, Navigate } from 'react-router-dom'
import CodeScope from './pages/CodeScope'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/codescope" replace />} />
      <Route path="/codescope" element={<CodeScope />} />
    </Routes>
  )
}

export default App
