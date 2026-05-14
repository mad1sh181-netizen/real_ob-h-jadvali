import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, MapPin, Wind, Droplets, Thermometer, Cloud,
  Navigation, Compass, Sun, Calendar, Settings,
  Bell, User, Gauge, Umbrella, CloudRain, X
} from 'lucide-react';
import Chart from 'chart.js/auto';

function App() {
  const [city, setCity] = useState('Tashkent');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');

  const chartRef = useRef(null);
  let chartInstance = useRef(null);

  const fetchWeatherData = async (searchCity) => {
    if (!searchCity) return;
    setLoading(true);
    setError('');
    try {
      // wttr.in ba'zan nomlarni g'alati qaytargani uchun searchCity dan foydalanamiz
      const response = await axios.get(`https://wttr.in/${searchCity}?format=j1`);
      const data = response.data;

      const current = {
        name: searchCity.charAt(0).toUpperCase() + searchCity.slice(1),
        temp: data.current_condition[0].temp_C,
        condition: data.current_condition[0].weatherDesc[0].value,
        humidity: data.current_condition[0].humidity,
        wind: data.current_condition[0].windspeedKmph,
        lat: data.nearest_area[0].latitude,
        lon: data.nearest_area[0].longitude,
        country: data.nearest_area[0].country[0].value,
        feelsLike: data.current_condition[0].FeelsLikeC,
      };

      const forecastData = data.weather.slice(0, 7).map(day => ({
        date: day.date,
        maxTemp: day.maxtempC,
        minTemp: day.mintempC,
        condition: day.hourly[0]?.weatherDesc[0].value || 'Clear',
        rainChance: day.hourly[0]?.chanceofrain || 0,
      }));

      setWeather(current);
      setForecast(forecastData);
    } catch (err) {
      setError('Shahar topilmadi yoki internet aloqasi yo‘q');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData(city);
  }, []);

  // Grafikni chizish
  useEffect(() => {
    if (forecast.length && chartRef.current && activeTab === 'dashboard') {
      if (chartInstance.current) chartInstance.current.destroy();
      const ctx = chartRef.current.getContext('2d');
      chartInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: forecast.map(day => new Date(day.date).toLocaleDateString('uz-UZ', { weekday: 'short' })),
          datasets: [{
            label: 'Yomg‘ir %',
            data: forecast.map(day => day.rainChance),
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14, 165, 233, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
            x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }
    return () => { if (chartInstance.current) chartInstance.current.destroy(); };
  }, [forecast, activeTab, weather]);

  const getWeatherIcon = (cond) => {
    const c = cond?.toLowerCase() || '';
    if (c.includes('sun') || c.includes('clear')) return <Sun size={28} className="text-yellow-400" />;
    if (c.includes('rain')) return <CloudRain size={28} className="text-blue-400" />;
    return <Cloud size={28} className="text-gray-400" />;
  };

  return (
    <div className="app-wrapper">
      {/* SIDEBAR */}
      <nav className="sidebar">
        <div className="logo"><Navigation size={30} color="#0ea5e9" /></div>
        <div className="menu-items">
          <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
            <Gauge size={22} /> <span>Dashboard</span>
          </button>
          <button className={activeTab === 'map' ? 'active' : ''} onClick={() => setActiveTab('map')}>
            <MapPin size={22} /> <span>Xarita</span>
          </button>
          <button className={activeTab === 'forecast' ? 'active' : ''} onClick={() => setActiveTab('forecast')}>
            <Calendar size={22} /> <span>7 Kunlik</span>
          </button>
        </div>
        <div className="profile"><User size={22} /></div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="header">
          <div className="title">
            <h1>SKYVOYAGE <span>v2.1</span></h1>
            <p>Global ob-havo monitoringi</p>
          </div>
          <form className="search-bar" onSubmit={(e) => { e.preventDefault(); fetchWeatherData(city); }}>
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Shahar nomi..." 
              value={city} 
              onChange={(e) => setCity(e.target.value)} 
            />
            <button type="submit">Izlash</button>
          </form>
        </header>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="status">
              Yuklanmoqda...
            </motion.div>
          ) : error ? (
            <div className="status error">{error}</div>
          ) : weather && (
            <motion.div 
              key={activeTab + weather.name} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="view-container"
            >
              
              {/* DASHBOARD VIEW */}
              {activeTab === 'dashboard' && (
                <div className="grid-layout">
                  <section className="hero-card">
                    <Compass className="watermark" size={200} />
                    <div className="hero-content">
                      <span className="tag">{weather.country}</span>
                      <h2>{weather.name}</h2>
                      <div className="big-temp">{weather.temp}°C</div>
                      <p className="condition-text">{weather.condition}</p>
                    </div>
                  </section>

                  <section className="stats-grid">
                    <div className="stat-box">
                      <Droplets color="#38bdf8" />
                      <div><p>Namlik</p><strong>{weather.humidity}%</strong></div>
                    </div>
                    <div className="stat-box">
                      <Wind color="#34d399" />
                      <div><p>Shamol</p><strong>{weather.wind} km/h</strong></div>
                    </div>
                    <div className="stat-box">
                      <Thermometer color="#fb7185" />
                      <div><p>His qilish</p><strong>{weather.feelsLike}°C</strong></div>
                    </div>
                  </section>

                  <section className="chart-section">
                    <h3>Yomg'ir ehtimoli grafigi</h3>
                    <div className="canvas-holder">
                      <canvas ref={chartRef}></canvas>
                    </div>
                  </section>
                </div>
              )}

              {/* MAP VIEW */}
              {activeTab === 'map' && (
                <div className="map-wrapper-full">
                  <div className="map-info">
                    <MapPin size={18} /> {weather.name} koordinatalari: {weather.lat}, {weather.lon}
                  </div>
                  <iframe 
                    title="location-map"
                    src={`https://maps.google.com/maps?q=${weather.lat},${weather.lon}&z=12&output=embed`}
                  ></iframe>
                </div>
              )}

              {/* FORECAST VIEW */}
              {activeTab === 'forecast' && (
                <div className="forecast-full-grid">
                  {forecast.map((day, idx) => (
                    <div key={idx} className="forecast-card">
                      <p className="f-date">{day.date}</p>
                      <div className="f-icon">{getWeatherIcon(day.condition)}</div>
                      <div className="f-temps">
                        <span className="max">{day.maxTemp}°</span>
                        <span className="min">{day.minTemp}°</span>
                      </div>
                      <div className="f-rain"><Umbrella size={14}/> {day.rainChance}%</div>
                    </div>
                  ))}
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        :root { --bg: #020617; --card: #0f172a; --accent: #0ea5e9; --text: #f8fafc; --text-dim: #94a3b8; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', sans-serif; overflow-x: hidden; }

        .app-wrapper { display: flex; min-height: 100vh; width: 100%; }

        /* Sidebar */
        .sidebar { 
          width: 80px; background: #0b1120; border-right: 1px solid #1e293b;
          display: flex; flex-direction: column; align-items: center; padding: 30px 0;
          position: sticky; top: 0; height: 100vh; transition: width 0.3s ease; z-index: 100;
        }
        .sidebar:hover { width: 180px; }
        .menu-items { flex: 1; display: flex; flex-direction: column; gap: 25px; margin-top: 50px; width: 100%; }
        .menu-items button { 
          background: none; border: none; color: var(--text-dim); cursor: pointer;
          display: flex; flex-direction: column; align-items: center; width: 100%; transition: 0.2s;
        }
        .menu-items button span { font-size: 10px; margin-top: 5px; display: none; }
        .sidebar:hover .menu-items button span { display: block; }
        .menu-items button.active { color: var(--accent); }
        .menu-items button:hover { color: white; }

        /* Main Content */
        .main-content { flex: 1; padding: 30px; max-width: 1200px; margin: 0 auto; width: 100%; }
        .header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 40px; }
        .title h1 { font-size: 24px; letter-spacing: 1px; }
        .title h1 span { color: var(--accent); font-size: 14px; }
        .title p { color: var(--text-dim); font-size: 13px; }

        .search-bar { 
          background: var(--card); border: 1px solid #1e293b; border-radius: 12px;
          display: flex; align-items: center; padding: 5px 15px; width: 100%; max-width: 400px;
        }
        .search-bar input { background: none; border: none; color: white; padding: 10px; outline: none; flex: 1; }
        .search-bar button { background: var(--accent); border: none; padding: 8px 18px; border-radius: 8px; color: white; font-weight: 600; cursor: pointer; }

        /* Grid Layout */
        .grid-layout { display: grid; gap: 20px; }
        .hero-card { 
          background: linear-gradient(135deg, #1e293b, #0f172a); border-radius: 24px; 
          padding: 40px; position: relative; overflow: hidden; border: 1px solid #334155;
        }
        .watermark { position: absolute; right: -30px; bottom: -30px; opacity: 0.05; }
        .big-temp { font-size: 80px; font-weight: 800; margin: 10px 0; }
        .tag { color: var(--accent); text-transform: uppercase; font-size: 12px; letter-spacing: 2px; }

        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
        .stat-box { background: var(--card); padding: 20px; border-radius: 20px; display: flex; align-items: center; gap: 15px; border: 1px solid #1e293b; }

        .chart-section { background: var(--card); padding: 25px; border-radius: 24px; border: 1px solid #1e293b; height: 350px; }
        .canvas-holder { height: 260px; margin-top: 20px; }

        /* Map Full */
        .map-wrapper-full iframe { width: 100%; height: 60vh; border-radius: 24px; border: none; filter: invert(90%) hue-rotate(180deg); margin-top: 20px; }
        .map-info { background: var(--card); padding: 10px 20px; border-radius: 10px; display: inline-block; font-size: 14px; }

        /* Forecast Full */
        .forecast-full-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; }
        .forecast-card { background: var(--card); padding: 20px; border-radius: 20px; text-align: center; border: 1px solid #1e293b; }
        .f-date { font-size: 12px; color: var(--text-dim); }
        .f-temps { margin: 15px 0; font-size: 20px; font-weight: bold; }
        .max { color: white; margin-right: 10px; }
        .min { color: var(--text-dim); }
        .f-rain { font-size: 12px; color: var(--accent); }

        .status { text-align: center; padding: 50px; font-size: 18px; color: var(--text-dim); }
        .error { color: #f87171; }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .app-wrapper { flex-direction: column; }
          .sidebar { 
            width: 100%; height: 70px; flex-direction: row; position: fixed; bottom: 0; top: auto; 
            border-right: none; border-top: 1px solid #1e293b; padding: 0 20px;
          }
          .sidebar:hover { width: 100%; }
          .menu-items { flex-direction: row; margin: 0; justify-content: space-around; }
          .logo, .profile { display: none; }
          .main-content { padding: 20px; padding-bottom: 100px; }
          .big-temp { font-size: 60px; }
        }
      `}</style>
    </div>
  );
}

export default App;