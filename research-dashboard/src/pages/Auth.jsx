import { useState } from 'react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    institute: '',
    department: '',
  });

  const navigate = useNavigate();

 const handleChange = (e) => {
  const { name, value } = e.target;

  // Clear department if role is changed to admin
  if (name === 'role' && value === 'admin') {
    setFormData((prev) => ({ ...prev, role: value, department: '' }));
  } else {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }
};

  const validateInputs = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email');
      return false;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
     if (
    isRegister && // 👈 This fixes it
    (formData.role === 'student' || formData.role === 'professor') &&
    !formData.department.trim()
  ) {
    toast.error('Department is required for students and professors');
    return false;
  }

  return true;
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateInputs()) return;

    const backendURL = 'http://localhost:5000';
    const url = isRegister
      ? `${backendURL}/api/auth/register`
      : `${backendURL}/api/auth/login`;

    const payload = isRegister
      ? formData
      : { email: formData.email, password: formData.password };

    try {
      const res = await axios.post(url, payload);
      toast.success(isRegister ? 'Registered Successfully!' : 'Login Successful');

      if (!isRegister) {
        localStorage.setItem('token', res.data.token);

        const user = JSON.parse(atob(res.data.token.split('.')[1]));
        const role = user.role;
        if (role === 'student') navigate('/student');
        else if (role === 'professor') navigate('/professor-dashboard');
        else if (role === 'admin') navigate('/admin-dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Toaster />
      {/* ✅ Navbar */}
      <nav className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-600">📚 ResearchHub</h1>
          <div className="space-x-4">
            <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Home</a>
            <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">About</a>
            <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Help</a>
          </div>
        </div>
      </nav>

      {/* ✅ Auth Card */}
      <div className="flex justify-center items-center py-16 px-4">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
            {isRegister ? 'Create an Account' : 'Login to Your Account'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="text"
                  name="institute"
                  placeholder="Institute Name"
                  value={formData.institute}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {isRegister && (formData.role === 'student' || formData.role === 'professor') && (
                  <input
                    type="text"
                    name="department"
                    placeholder="Department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                  />
                )}
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="student">Student</option>
                  <option value="professor">Professor</option>
                  <option value="admin">Admin</option>
                </select>
              </>
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-semibold"
            >
              {isRegister ? 'Register' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-blue-600 hover:underline font-medium"
            >
              {isRegister ? 'Login here' : 'Register here'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
