import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Auth from "./pages/Auth";
import StudentDashboard from './pages/StudentDashboard';
import Upload from './pages/Upload';



export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path='/student' element={<StudentDashboard/>}/>
        <Route path="/upload" element={<Upload />} />
      </Routes>
    </Router>
  );
}
