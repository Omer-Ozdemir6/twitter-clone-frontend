import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { 
  MessageCircle, 
  Repeat2, 
  Heart, 
  BarChart3, 
  Share, 
  Pencil, 
  Trash2,
  LogOut 
} from 'lucide-react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [tweets, setTweets] = useState([]);
  const [newTweet, setNewTweet] = useState("");
  const [commentTexts, setCommentTexts] = useState({});
  const [expandedTweets, setExpandedTweets] = useState({});
  const [editingTweetId, setEditingTweetId] = useState(null);
  const [editTweetContent, setEditTweetContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentContent, setEditCommentContent] = useState("");

  const formatXDate = (dateString) => {
    if (!dateString) return "şimdi";
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);
    if (diffInSeconds < 60) return `${diffInSeconds < 0 ? 0 : diffInSeconds}sn`;
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}d`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}sa`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}g`;
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  };

  const getAuthHeader = useCallback(() => {
    const savedCreds = localStorage.getItem('userCreds');
    return savedCreds ? { headers: { 'Authorization': `Basic ${savedCreds}` } } : {};
  }, []);

  const fetchTweets = useCallback(() => {
    axios.get('http://localhost:3000/tweet', getAuthHeader())
      .then(res => {
        const sortedTweets = res.data.reverse(); 
        setTweets(sortedTweets);
      })
      .catch(err => console.error("Tweetler gelmedi:", err));
  }, [getAuthHeader]);

  useEffect(() => {
    const saved = localStorage.getItem('userCreds');
    if (saved) { 
      setIsLoggedIn(true); 
      fetchTweets(); 
    }
  }, [fetchTweets]);

  const handleLogin = (e) => {
    e.preventDefault();
    const creds = btoa(`${username}:${password}`);
    axios.get('http://localhost:3000/tweet', { headers: { 'Authorization': `Basic ${creds}` } })
      .then(() => {
        localStorage.setItem('userCreds', creds);
        localStorage.setItem('username', username);
        setIsLoggedIn(true);
        fetchTweets();
      })
      .catch(() => alert("Giriş başarısız!"));
  };

  const handleLogout = () => {
    if (window.confirm("Çıkış yapmak istediğinize emin misiniz?")) {
      localStorage.removeItem('userCreds');
      localStorage.removeItem('username');
      setIsLoggedIn(false);
      setUsername("");
      setPassword("");
    }
  };

  const handleSendTweet = () => {
    if (!newTweet.trim()) return;
    axios.post('http://localhost:3000/tweet', { content: newTweet }, getAuthHeader())
      .then(() => { setNewTweet(""); fetchTweets(); })
      .catch(() => alert("Tweet atılamadı!"));
  };

  const handleUpdateTweet = (id) => {
    axios.put(`http://localhost:3000/tweet/${id}`, { content: editTweetContent }, getAuthHeader())
      .then(() => { setEditingTweetId(null); fetchTweets(); })
      .catch(() => alert("Güncelleme hatası!"));
  };

  const handleDeleteTweet = (id) => {
    if (window.confirm("Bu tweeti silmek istediğinize emin misiniz?")) {
      axios.delete(`http://localhost:3000/tweet/${id}`, getAuthHeader())
        .then(() => fetchTweets())
        .catch(() => alert("Silme yetkiniz yok!"));
    }
  };

  const handleSendComment = (tweetId) => {
    const content = commentTexts[tweetId];
    if (!content?.trim()) return;
    axios.post('http://localhost:3000/comment', { content, tweetId }, getAuthHeader())
      .then(() => { 
        setCommentTexts({ ...commentTexts, [tweetId]: "" }); 
        fetchTweets(); 
      })
      .catch(() => alert("Yorum yapılamadı!"));
  };

  const handleUpdateComment = (id) => {
    axios.put(`http://localhost:3000/comment/${id}`, { content: editCommentContent }, getAuthHeader())
      .then(() => { setEditingCommentId(null); fetchTweets(); });
  };

  const handleDeleteComment = (id) => {
    if (window.confirm("Bu yorumu silmek istediğinize emin misiniz?")) {
      axios.delete(`http://localhost:3000/comment/${id}`, getAuthHeader())
        .then(() => fetchTweets())
        .catch(() => alert("Silme hatası!"));
    }
  };

  const handleLike = (tweetId, likedByCurrentUser) => {
    const endpoint = likedByCurrentUser ? 'dislike' : 'like';
    axios.post(`http://localhost:3000/${endpoint}/${tweetId}`, {}, getAuthHeader())
      .then(() => fetchTweets())
      .catch(err => console.error("Beğeni hatası:", err));
  };

  const toggleComments = (tweetId) => {
    setExpandedTweets(prev => ({ ...prev, [tweetId]: !prev[tweetId] }));
  };

  if (!isLoggedIn) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <form onSubmit={handleLogin} style={{ width: '320px', textAlign: 'center' }}>
          <h1 style={{ fontWeight: 'bold', fontSize: '31px', marginBottom: '20px' }}>X'e giriş yap</h1>
          <input type="text" placeholder="Kullanıcı adı" value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '15px', margin: '10px 0', border: '1px solid #cfd9de', borderRadius: '4px', fontSize: '17px' }} required />
          <input type="password" placeholder="Şifre" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '15px', margin: '10px 0', border: '1px solid #cfd9de', borderRadius: '4px', fontSize: '17px' }} required />
          <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#000', color: '#fff', borderRadius: '25px', fontWeight: 'bold', fontSize: '16px', marginTop: '10px', cursor: 'pointer' }}>Giriş yap</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', borderLeft: '1px solid #eff3f4', borderRight: '1px solid #eff3f4', minHeight: '100vh', fontFamily: 'sans-serif', backgroundColor: '#fff' }}>
      
      {/* HEADER - Kullanıcı Adı Burada Kalıyor */}
      <div style={{ padding: '15px', borderBottom: '1px solid #eff3f4', position: 'sticky', top: 0, backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(12px)', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0 }}>Anasayfa</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#536471' }}>@{localStorage.getItem('username')}</p>
        </div>
        <div onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#f4212e', fontWeight: 'bold' }}>
          <LogOut size={18} />
          <span style={{ fontSize: '14px' }}>Çıkış Yap</span>
        </div>
      </div>

      {/* TWEET ATMA - Mesaj kutusunun içinden ismi kaldırdık */}
      <div style={{ padding: '15px', borderBottom: '1px solid #eff3f4', display: 'flex', gap: '12px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#1d9bf0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '20px' }}>
          {localStorage.getItem('username')?.[0]?.toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <textarea 
            value={newTweet} 
            onChange={e => setNewTweet(e.target.value)} 
            placeholder="Neler oluyor?" 
            style={{ width: '100%', border: 'none', fontSize: '20px', outline: 'none', resize: 'none', minHeight: '100px', fontFamily: 'inherit' }} 
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #eff3f4', paddingTop: '10px' }}>
            <button onClick={handleSendTweet} disabled={!newTweet.trim()} style={{ backgroundColor: '#1d9bf0', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '25px', fontWeight: 'bold', opacity: newTweet.trim() ? 1 : 0.5, cursor: 'pointer' }}>Tweetle</button>
          </div>
        </div>
      </div>

      {/* TWEET AKIŞI */}
      {tweets.map(t => (
        <React.Fragment key={t.id}>
          <div style={{ padding: '12px 16px', borderBottom: expandedTweets[t.id] ? 'none' : '1px solid #eff3f4' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#1d9bf0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>{t.username[0]?.toUpperCase()}</div>
                {expandedTweets[t.id] && <div style={{ width: '2px', flexGrow: 1, backgroundColor: '#cfd9de', marginTop: '4px' }}></div>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: '4px', fontSize: '15px' }}>
                    <span style={{ fontWeight: 'bold' }}>{t.username}</span>
                    <span style={{ color: '#536471' }}>@{t.username} · {formatXDate(t.createAt || t.createdAt)}</span>
                  </div>
                  {t.username === localStorage.getItem('username') && (
                    <div style={{ color: '#536471', display: 'flex', gap: '12px' }}>
                      <Pencil size={17} onClick={() => { setEditingTweetId(t.id); setEditTweetContent(t.content); }} style={{ cursor: 'pointer' }} />
                      <Trash2 size={17} onClick={() => handleDeleteTweet(t.id)} style={{ cursor: 'pointer' }} />
                    </div>
                  )}
                </div>
                {editingTweetId === t.id ? (
                  <div style={{ marginTop: '8px' }}>
                    <textarea value={editTweetContent} onChange={e => setEditTweetContent(e.target.value)} style={{ width: '100%', borderRadius: '8px', border: '1px solid #1d9bf0', padding: '10px', outline: 'none' }} />
                    <div style={{ marginTop: '5px' }}>
                      <button onClick={() => handleUpdateTweet(t.id)} style={{ backgroundColor: '#1d9bf0', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer' }}>Kaydet</button>
                      <button onClick={() => setEditingTweetId(null)} style={{ background: 'none', border: 'none', marginLeft: '10px', color: '#536471', cursor: 'pointer' }}>İptal</button>
                    </div>
                  </div>
                ) : <p style={{ margin: '4px 0 12px 0', fontSize: '15px', lineHeight: '20px', color: '#0f1419' }}>{t.content}</p>}
                
                {/* ETKİLEŞİM İKONLARI */}
                <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '425px', color: '#536471' }}>
                  <div onClick={() => toggleComments(t.id)} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <MessageCircle size={18} /> <span style={{ fontSize: '13px' }}>{t.comments?.length || 0}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Repeat2 size={18} /> <span style={{ fontSize: '13px' }}>0</span></div>
                  
                  <div 
                    onClick={() => handleLike(t.id, t.likedByCurrentUser)} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      cursor: 'pointer',
                      color: t.likedByCurrentUser ? '#f91880' : '#536471',
                      transition: 'color 0.2s'
                    }}
                  >
                    <Heart size={18} fill={t.likedByCurrentUser ? '#f91880' : 'none'} /> 
                    <span style={{ fontSize: '13px' }}>{t.likesCount || 0}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BarChart3 size={18} /> <span style={{ fontSize: '13px' }}>176,4 B</span></div>
                  <Share size={18} style={{ cursor: 'pointer' }} />
                </div>
              </div>
            </div>
          </div>

          {/* YORUMLAR */}
          {expandedTweets[t.id] && (
            <>
              {t.comments && t.comments.map((c) => (
                <div key={c.id} style={{ padding: '0 16px' }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '2px', height: '12px', backgroundColor: '#cfd9de' }}></div>
                      <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#71767b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>{c.username[0]?.toUpperCase()}</div>
                      <div style={{ width: '2px', flexGrow: 1, backgroundColor: '#cfd9de', marginTop: '4px' }}></div>
                    </div>
                    <div style={{ flex: 1, paddingBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: '15px' }}>
                          <span style={{ fontWeight: 'bold' }}>{c.username}</span> 
                          <span style={{ color: '#536471' }}>@{c.username} · {formatXDate(c.createAt || c.createdAt)}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', color: '#536471' }}>
                           {c.username === localStorage.getItem('username') && (
                             <Pencil size={15} onClick={() => { setEditingCommentId(c.id); setEditCommentContent(c.content); }} style={{ cursor: 'pointer' }} />
                           )}
                           {(c.username === localStorage.getItem('username') || t.username === localStorage.getItem('username')) && (
                             <Trash2 size={15} onClick={() => handleDeleteComment(c.id)} style={{ cursor: 'pointer' }} />
                           )}
                        </div>
                      </div>
                      <div style={{ fontSize: '13px', color: '#536471' }}><span style={{ color: '#1d9bf0' }}>@{t.username}</span> adlı kişiye yanıt olarak</div>
                      
                      {editingCommentId === c.id ? (
                        <div style={{ marginTop: '8px' }}>
                          <textarea value={editCommentContent} onChange={e => setEditCommentContent(e.target.value)} style={{ width: '100%', borderRadius: '8px', border: '1px solid #1d9bf0', padding: '10px', outline: 'none' }} />
                          <button onClick={() => handleUpdateComment(c.id)} style={{ backgroundColor: '#1d9bf0', color: 'white', border: 'none', padding: '5px 15px', borderRadius: '20px', marginTop: '5px', fontWeight: 'bold' }}>Kaydet</button>
                        </div>
                      ) : <p style={{ margin: '4px 0', fontSize: '15px', color: '#0f1419' }}>{c.content}</p>}
                    </div>
                  </div>
                </div>
              ))}
              
              <div style={{ padding: '0 16px 12px 16px', borderBottom: '1px solid #eff3f4' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: '2px', height: '12px', backgroundColor: '#cfd9de' }}></div>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#eff3f4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#71767b', fontWeight: 'bold' }}>{localStorage.getItem('username')?.[0]?.toUpperCase()}</div>
                  </div>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '10px' }}>
                    <input type="text" placeholder="Yanıtını gönder" value={commentTexts[t.id] || ""} onChange={e => setCommentTexts({ ...commentTexts, [t.id]: e.target.value })} style={{ flex: 1, border: 'none', padding: '10px 0', fontSize: '16px', outline: 'none' }} />
                    <button onClick={() => handleSendComment(t.id)} style={{ backgroundColor: '#1d9bf0', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer' }}>Yanıtla</button>
                  </div>
                </div>
              </div>
            </>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default App;