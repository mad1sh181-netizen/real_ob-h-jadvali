import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, MapPin, Wind, Droplets, Thermometer, Cloud,
  Navigation, Compass, Sun, Calendar, Settings,
  Bell, User, Gauge, Umbrella, CloudRain
} from 'lucide-react';
import Chart from 'chart.js/auto';

function App() {
  const [city, setCity] = useState('Tashkent');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); // Tugmalar uchun state

  const chartRef = useRef(null);
  let chartInstance = useRef(null);

  const fetchWeatherData = async (searchCity) => {
    if (!searchCity) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`https://wttr.in/${searchCity}?format=j1`);
      const data = response.data;

      const current = {
        // API "Chiwa" desa ham, biz qidirilgan nomni chiroyli ko'rsatamiz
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
      setError('Shahar topilmadi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData(city);
  }, []);

  useEffect(() => {
    if (forecast.length && chartRef.current && activeTab === 'dashboard') {
      if (chartInstance.current) chartInstance.current.destroy();
      chartInstance.current = new Chart(chartRef.current, {
        type: 'bar',
        data: {
          labels: forecast.map(day => new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })),
          datasets: [{
            label: 'Yomg‘ir ehtimoli (%)',
            data: forecast.map(day => day.rainChance),
            backgroundColor: 'rgba(14, 165, 233, 0.5)',
            borderColor: '#0ea5e9',
            borderWidth: 1,
            borderRadius: 5,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
            x: { ticks: { color: '#94a3b8' } }
          }
        }
      });
    }
    return () => { if (chartInstance.current) chartInstance.current.destroy(); };
  }, [forecast, activeTab]);

  const getWeatherIcon = (cond) => {
    const c = cond?.toLowerCase() || '';
    if (c.includes('sun') || c.includes('clear')) return <Sun size={24} color="#fbbf24" />;
    if (c.includes('rain')) return <CloudRain size={24} color="#0ea5e9" />;
    return <Cloud size={24} color="#94a3b8" />;
  };

  return (
    <div className="app-container">
      {/* SIDEBAR */}
      <aside className="main-sidebar">
        <div className="side-logo"><Navigation size={28} /></div>
        <nav className="nav-menu">
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Gauge size={22} /><span>Dashboard</span>
          </div>
          <div className={`nav-item ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
            <MapPin size={22} /><span>Xarita</span>
          </div>
          <div className={`nav-item ${activeTab === 'forecast' ? 'active' : ''}`} onClick={() => setActiveTab('forecast')}>
            <Calendar size={22} /><span>Prognoz</span>
          </div>
        </nav>
      </aside>

      {/* ASOSIY QISM */}
      <main className="dashboard-view">
        <header className="top-bar">
          <div className="brand">
            <h1>SKYVOYAGE <span>v2.0</span></h1>
          </div>
          <form className="search-box" onSubmit={(e) => { e.preventDefault(); fetchWeatherData(city); }}>
            <Search size={18} color="#64748b" />
            <input type="text" placeholder="Shaharni kiriting..." value={city} onChange={(e) => setCity(e.target.value)} />
            <button type="submit">Izlash</button>
          </form>
        </header>

        <AnimatePresence mode="wait">
          {loading ? (
            <div className="loader">Yuklanmoqda...</div>
          ) : error ? (
            <div className="error-msg">{error}</div>
          ) : weather && (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="dynamic-content">
              
              {/* Dashboard ko'rinishi */}
              {activeTab === 'dashboard' && (
                <div className="content-grid">
                  <div className="main-stats-row">
                    <div className="weather-hero">
                      <Compass size={180} className="bg-icon" />
                      <div className="hero-info">
                        <span className="country-tag">{weather.country}</span>
                        <h2 className="city-name">{weather.name}</h2>
                        <div className="temp-display">{weather.temp}°C</div>
                        <p className="desc">{weather.condition}</p>
                      </div>
                    </div>
                    <div className="details-panel">
                       <div className="detail-card"><Droplets color="#0ea5e9"/> <div><p>Namlik</p><h3>{weather.humidity}%</h3></div></div>
                       <div className="detail-card"><Wind color="#10b981"/> <div><p>Shamol</p><h3>{weather.wind} km/h</h3></div></div>
                       <div className="detail-card"><Thermometer color="#f43f5e"/> <div><p>His qilish</p><h3>{weather.feelsLike}°C</h3></div></div>
                    </div>
                  </div>

                  <div className="bottom-row">
                    <div className="chart-area">
                      <p>Yomg'ir ehtimoli (%)</p>
                      <div className="c-wrap"><canvas ref={chartRef}></canvas></div>
                    </div>
                    <div className="forecast-mini">
                       {forecast.slice(0, 4).map((day, i) => (
                         <div key={i} className="mini-card">
                            <span>{new Date(day.date).toLocaleDateString('uz-UZ', {weekday: 'short'})}</span>
                            {getWeatherIcon(day.condition)}
                            <strong>{day.maxTemp}°</strong>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Xarita ko'rinishi */}
              {activeTab === 'map' && (
                <div className="map-view-full">
                  <h3>{weather.name} joylashuvi</h3>
                  <iframe 
                    title="map"
                    src={`https://www.google.com/maps?q=${weather.lat},${weather.lon}&z=12&output=embed`}
                  ></iframe>
                </div>
              )}

              {/* To'liq prognoz ko'rinishi */}
              {activeTab === 'forecast' && (
                <div className="forecast-full">
                  <h3>7 kunlik ob-havo ma'lumoti</h3>
                  <div className="forecast-grid">
                    {forecast.map((day, i) => (
                      <div key={i} className="f-card-large">
                        <p>{day.date}</p>
                        {getWeatherIcon(day.condition)}
                        <h2>{day.maxTemp}°C / {day.minTemp}°C</h2>
                        <span className="rain-tag"><Umbrella size={14}/> {day.rainChance}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #020617; font-family: 'Inter', sans-serif; color: white; }
        
        .app-container { display: flex; min-height: 100vh; width: 100%; }

        /* Sidebar */
        .main-sidebar {
          width: 80px;
          background: #0f172a;
          border-right: 1px solid rgba(255,255,255,0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 30px 0;
          flex-shrink: 0;
          transition: width 0.3s;
          position: sticky;
          top: 0;
          height: 100vh;
        }
        .main-sidebar:hover { width: 160px; }
        .main-sidebar span { display: none; margin-top: 8px; font-size: 12px; }
        .main-sidebar:hover span { display: block; }
        .nav-menu { flex: 1; display: flex; flex-direction: column; gap: 30px; margin-top: 40px; }
        .nav-item { cursor: pointer; display: flex; flex-direction: column; align-items: center; color: #64748b; transition: 0.3s; width: 100%; }
        .nav-item.active { color: #0ea5e9; }

        /* Dashboard View */
        .dashboard-view { flex: 1; padding: 20px; max-width: 1400px; margin: 0 auto; width: 100%; }
        
        .top-bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 20px; margin-bottom: 30px; }
        .search-box { 
          display: flex; align-items: center; background: #1e293b; padding: 0 15px; 
          border-radius: 12px; border: 1px solid #334155; width: 100%; max-width: 400px; 
        }
        .search-box input { flex: 1; background: none; border: none; padding: 12px; color: white; outline: none; }
        .search-box button { background: #0ea5e9; border: none; padding: 8px 15px; border-radius: 8px; color: white; cursor: pointer; }

        /* Responsive Grid */
        .main-stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 20px; }
        .weather-hero { 
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); 
          padding: 40px; border-radius: 24px; position: relative; overflow: hidden;
        }
        .bg-icon { position: absolute; right: -20px; bottom: -20px; opacity: 0.1; }
        .temp-display { font-size: 64px; font-weight: 800; margin: 10px 0; }

        .details-panel { display: grid; gap: 15px; }
        .detail-card { background: #1e293b; padding: 20px; border-radius: 20px; display: flex; align-items: center; gap: 15px; }

        .bottom-row { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; }
        .chart-area { background: #0f172a; padding: 20px; border-radius: 24px; height: 300px; border: 1px solid #1e293b; }
        .c-wrap { height: 230px; }

        .forecast-mini { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .mini-card { background: #1e293b; border-radius: 15px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 15px; }

        /* Map Full View */
        .map-view-full iframe { width: 100%; height: 70vh; border-radius: 24px; border: none; margin-top: 20px; filter: invert(90%) hue-rotate(180deg); }
        
        /* Forecast Full View */
        .forecast-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px; margin-top: 20px; }
        .f-card-large { background: #1e293b; padding: 25px; border-radius: 20px; text-align: center; }
        .rain-tag { display: inline-flex; align-items: center; gap: 5px; color: #0ea5e9; margin-top: 10px; }

        /* Media Queries for Mobile */
        @media (max-width: 768px) {
          .app-container { flex-direction: column; }
          .main-sidebar { width: 100%; height: auto; flex-direction: row; padding: 10px 20px; position: fixed; bottom: 0; z-index: 100; border-right: none; border-top: 1px solid #334155; }
          .nav-menu { flex-direction: row; margin: 0; width: 100%; justify-content: space-around; }
          .dashboard-view { padding-bottom: 100px; }
          .bottom-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

export default App;