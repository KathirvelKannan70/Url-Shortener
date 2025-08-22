import { useState } from "react";

export default function UrlShortener() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const [lookupCode, setLookupCode] = useState("");
  const [lookupStats, setLookupStats] = useState(null);

  const handleShorten = async () => {
    if (!url) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (data.short_url) {
        setShortUrl(data.short_url);
        fetchStats(data.short_code);
      } else {
        alert(data.error || "Failed to shorten URL");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend");
    }

    setLoading(false);
  };

  const fetchStats = async (code) => {
    try {
      const res = await fetch(`http://localhost:5000/api/stats/${code}`);
      const data = await res.json();
      if (!data.error) setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLookup = async () => {
    if (!lookupCode) return;

    // extract only the short code if user pasted full URL
    const code = lookupCode.includes("/")
      ? lookupCode.split("/").pop()
      : lookupCode;

    try {
      const res = await fetch(`http://localhost:5000/api/stats/${code}`);
      const data = await res.json();
      if (!data.error) {
        setLookupStats(data);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Error fetching stats");
    }
  };

  return (
    <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6">
      <h1 className="text-2xl font-bold text-center mb-4">🔗 URL Shortener</h1>

      {/* URL Input */}
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter your long URL..."
        className="w-full p-3 border rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <button
        onClick={handleShorten}
        disabled={loading}
        className="w-full bg-blue-500 text-white font-medium py-2 px-4 rounded-lg hover:bg-blue-600 transition disabled:bg-gray-400"
      >
        {loading ? "Shortening..." : "Shorten URL"}
      </button>

      {/* Shortened URL */}
      {shortUrl && (
        <div className="mt-4 p-3 border rounded-lg bg-gray-50 text-center">
          <p className="text-gray-700">Shortened URL:</p>
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 font-medium"
          >
            {shortUrl}
          </a>
          <button
            onClick={() => navigator.clipboard.writeText(shortUrl)}
            className="ml-2 text-sm bg-gray-200 px-2 py-1 rounded hover:bg-gray-300"
          >
            Copy
          </button>
        </div>
      )}

      {/* Stats after shortening */}
      {stats && (
        <div className="mt-4 p-3 border rounded-lg bg-gray-50">
          <h2 className="font-semibold mb-2">📊 Stats</h2>
          <p>
            <strong>Original:</strong> {stats.url}
          </p>
          <p>
            <strong>Clicks:</strong> {stats.clicks}
          </p>
          <p>
            <strong>Created:</strong>{" "}
            {new Date(stats.created_at).toLocaleString()}
          </p>
        </div>
      )}

      {/* Stats Lookup */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-2">🔍 Lookup Stats</h2>
        <input
          type="text"
          value={lookupCode}
          onChange={(e) => setLookupCode(e.target.value)}
          placeholder="Enter short code or URL..."
          className="w-full p-3 border rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-green-400"
        />
        <button
          onClick={handleLookup}
          className="w-full bg-green-500 text-white font-medium py-2 px-4 rounded-lg hover:bg-green-600 transition"
        >
          Get Stats
        </button>

        {lookupStats && (
          <div className="mt-4 p-3 border rounded-lg bg-gray-50">
            <h2 className="font-semibold mb-2">📊 Lookup Result</h2>
            <p>
              <strong>Original:</strong> {lookupStats.url}
            </p>
            <p>
              <strong>Clicks:</strong> {lookupStats.clicks}
            </p>
            <p>
              <strong>Created:</strong>{" "}
              {new Date(lookupStats.created_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
