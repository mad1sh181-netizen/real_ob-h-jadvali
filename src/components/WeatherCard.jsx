import { motion } from 'framer-motion';

export default function WeatherCard({ weather }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 mt-6"
    >
      <h2 className="text-2xl font-bold">{weather.name}</h2>
      <p className="text-4xl font-bold mt-2">{Math.round(weather.main.temp)}°C</p>
      <p className="text-gray-500 capitalize">
        {weather.weather[0].description}
      </p>
      <p className="mt-2">Humidity: {weather.main.humidity}%</p>
      <p>Wind: {weather.wind.speed} m/s</p>
    </motion.div>
  );
}