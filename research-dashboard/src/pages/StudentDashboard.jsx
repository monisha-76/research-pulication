// frontend/src/pages/StudentDashboard.jsx
import React, { useEffect, useState } from 'react';
import api from '../api/axios'; // <-- adjust path to your axios instance file
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [filters, setFilters] = useState({ title: '', department: '', year: '' });
  const [commentTexts, setCommentTexts] = useState({});
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0 });

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [papersRes, statsRes] = await Promise.all([
        api.get('/papers/approved'),
        api.get('/papers/my-stats')
      ]);
      const transformed = papersRes.data.map(p => ({
        ...p,
        likesCount: p.likes ? p.likes.length : 0
      }));
      setPapers(transformed);
      setStats(statsRes.data || { total: 0, approved: 0, pending: 0 });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const filteredPapers = papers.filter(p =>
    p.title.toLowerCase().includes(filters.title.toLowerCase()) &&
    p.department.toLowerCase().includes(filters.department.toLowerCase()) &&
    (filters.year === '' || p.year.toString() === filters.year)
  );

  const handleLike = async (paperId) => {
    try {
      const res = await api.post(`/papers/${paperId}/like`);
      setPapers(prev => prev.map(p => p._id === paperId ? { ...p, likesCount: res.data.likesCount } : p));
    } catch (err) {
      console.error(err);
      toast.error('Could not toggle like');
    }
  };

  const handleCommentChange = (paperId, text) => {
    setCommentTexts(prev => ({ ...prev, [paperId]: text }));
  };

  const handlePostComment = async (paperId) => {
    const text = (commentTexts[paperId] || '').trim();
    if (!text) return toast.error('Comment cannot be empty');

    try {
      const res = await api.post(`/papers/${paperId}/comment`, { text });
      // res.data.comments is populated with user.name
      setPapers(prev => prev.map(p => p._id === paperId ? { ...p, comments: res.data.comments } : p));
      setCommentTexts(prev => ({ ...prev, [paperId]: '' }));
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.msg || 'Failed to post comment');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <Toaster />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Student Dashboard</h1>
        <div className="relative">
          <button className="text-2xl" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white shadow-md p-3 rounded">
              <ul className="space-y-2">
                <li className="p-2 hover:bg-gray-100 cursor-pointer" onClick={() => { setMenuOpen(false); /* maybe navigate to my publications route */ }}>
                  My Publications
                </li>
                <li className="p-2 hover:bg-gray-100 cursor-pointer" onClick={() => { setMenuOpen(false); navigate('/upload'); }}>
                  Upload New Paper
                </li>
                <li className="p-2 hover:bg-gray-100 cursor-pointer" onClick={() => { setMenuOpen(false); /* could navigate to approved list route */ }}>
                  Approved List
                </li>
                <li className="p-2 hover:bg-gray-100 cursor-pointer" onClick={() => { setOverviewOpen(true); setMenuOpen(false); }}>
                  Overview
                </li>
                <li className="p-2 hover:bg-red-100 cursor-pointer text-red-600" onClick={handleLogout}>
                  Logout
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Overview modal/panel */}
      {overviewOpen && (
        <div className="max-w-sm bg-white p-4 rounded shadow mt-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">Overview</h3>
            <button onClick={() => setOverviewOpen(false)}>✕</button>
          </div>
          <div className="mt-3">
            <p><strong>Total papers:</strong> {stats.total}</p>
            <p><strong>Approved:</strong> {stats.approved}</p>
            <p><strong>Pending:</strong> {stats.pending}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl">
        <input name="title" value={filters.title} onChange={handleFilterChange} placeholder="Filter by Title" className="p-2 border rounded" />
        <input name="department" value={filters.department} onChange={handleFilterChange} placeholder="Filter by Department" className="p-2 border rounded" />
        <input name="year" value={filters.year} onChange={handleFilterChange} placeholder="Filter by Year" className="p-2 border rounded" />
      </div>

      {/* Papers */}
      <div className="mt-6 space-y-4 max-w-4xl">
        {filteredPapers.length === 0 ? (
          <div className="bg-white p-6 rounded shadow">No approved papers found.</div>
        ) : filteredPapers.map(paper => (
          <div key={paper._id} className="bg-white p-4 shadow rounded">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold">{paper.title}</h2>
                <p className="text-sm text-gray-700"><strong>Authors:</strong> {Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors}</p>
                <p className="text-sm text-gray-700"><strong>Department:</strong> {paper.department}</p>
                <p className="text-sm text-gray-700"><strong>Year:</strong> {paper.year}</p>
                <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View PDF</a>
              </div>
              <div className="text-right">
                <div className="mb-2">
                  <button onClick={() => handleLike(paper._id)} className="bg-blue-600 text-white px-3 py-1 rounded">
                    ❤️ {paper.likesCount ?? 0}
                  </button>
                </div>
              </div>
            </div>

            {/* Comments */}
            <div className="mt-3 border-t pt-3">
              <div className="space-y-2 max-h-40 overflow-auto">
                {(paper.comments || []).map((c, idx) => (
                  <div key={idx} className="text-sm">
                    <strong>{c.user?.name || (c.user && (typeof c.user === 'string' ? c.user : c.user._id))}:</strong> {c.text}
                  </div>
                ))}
              </div>

              <div className="mt-2 flex gap-2">
                <input
                  value={commentTexts[paper._id] || ''}
                  onChange={(e) => handleCommentChange(paper._id, e.target.value)}
                  placeholder="Add comment..."
                  className="flex-1 border p-2 rounded"
                />
                <button onClick={() => handlePostComment(paper._id)} className="bg-green-600 text-white px-3 py-1 rounded">Post</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentDashboard;
