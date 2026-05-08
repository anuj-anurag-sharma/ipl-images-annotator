import React, { useState, useRef } from 'react';

const LABEL_MAP = {
  0: { name: "No team", color: "#9ca3af" },
  1: { name: "CSK", color: "#FDB913" },
  2: { name: "DC", color: "#000080" },
  3: { name: "GT", color: "#0B2135" },
  4: { name: "KKR", color: "#3A225D" },
  5: { name: "LSG", color: "#0057E7" },
  6: { name: "MI", color: "#004BA0" },
  7: { name: "PBKS", color: "#ED1B24" },
  8: { name: "RR", color: "#EA1A85" },
  9: { name: "RCB", color: "#2B2A29" },
  10: { name: "SRH", color: "#FF822A" }
};

export default function TeamAnnotator() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState("annotations"); // Track original filename
  const [annotations, setAnnotations] = useState(Array(64).fill(0));
  const [selectedTeam, setSelectedTeam] = useState(1); 
  const [pasteValue, setPasteValue] = useState('');
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Store filename without extension
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setFileName(nameWithoutExt);

      const reader = new FileReader();
      reader.onload = (en) => setImage(en.target.result);
      reader.readAsDataURL(file);
      setAnnotations(Array(64).fill(0));
    }
  };

  const applyLabel = (index) => {
    const newAnnos = [...annotations];
    newAnnos[index] = newAnnos[index] === selectedTeam ? 0 : selectedTeam;
    setAnnotations(newAnnos);
  };

  // --- NEW DOWNLOAD FUNCTION ---
  const downloadTxtFile = () => {
    const content = `y = np.array([${annotations.join(', ')}])`;
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${fileName}.txt`; // Uses the image's name
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleLoadPastedArray = () => {
    const nums = pasteValue.match(/\d+/g);
    if (nums && nums.length === 64) {
      setAnnotations(nums.map(n => parseInt(n)));
    } else {
      alert(`Error: Found ${nums ? nums.length : 0} numbers. Need 64.`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif', backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      <header style={{ marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center', background: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: 0, color: '#1a365d' }}>IPL Grid Annotator</h2>
        <input type="file" ref={fileInputRef} onChange={handleImageChange} style={{ display: 'none' }} accept="image/*" />
        
        <button onClick={() => fileInputRef.current.click()} style={btnStyle("#4a5568")}>Upload Image</button>
        
        {/* DOWNLOAD BUTTON */}
        <button 
          onClick={downloadTxtFile} 
          disabled={!image}
          style={btnStyle(image ? "#2f855a" : "#cbd5e0")}
        >
          Download {fileName}.txt
        </button>
      </header>

      <div style={{ background: 'white', padding: '15px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h4 style={{ marginTop: 0, marginBottom: '10px' }}>Paste Python Grid Array:</h4>
        <div style={{ display: 'flex', gap: '10px' }}>
          <textarea 
            value={pasteValue}
            onChange={(e) => setPasteValue(e.target.value)}
            placeholder="Paste np.array here..."
            style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'monospace', height: '60px' }}
          />
          <button onClick={handleLoadPastedArray} style={btnStyle("#3182ce")}>Load Into Grid</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
        {/* Sidebar */}
        <div style={{ width: '200px', background: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h4 style={{ marginTop: 0 }}>Teams:</h4>
          {Object.entries(LABEL_MAP).map(([id, info]) => (
            <div 
              key={id} 
              onClick={() => setSelectedTeam(parseInt(id))}
              style={{ 
                padding: '8px', margin: '4px 0', cursor: 'pointer', borderRadius: '4px',
                border: selectedTeam === parseInt(id) ? `2px solid ${info.color}` : '2px solid transparent',
                backgroundColor: selectedTeam === parseInt(id) ? `${info.color}22` : 'transparent',
                display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 'bold'
              }}
            >
              <div style={{ width: '12px', height: '12px', backgroundColor: info.color, borderRadius: '50%' }}></div>
              {info.name}
            </div>
          ))}
        </div>

        {/* Canvas */}
        <div style={{ position: 'relative', width: '800px', height: '600px', backgroundColor: '#ddd', borderRadius: '4px', overflow: 'hidden' }}>
          {image ? (
            <>
              <img src={image} style={{ width: '100%', height: '100%', objectFit: 'fill' }} alt="stadium" />
              <div style={{ 
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gridTemplateRows: 'repeat(8, 1fr)'
              }}>
                {annotations.map((labelId, idx) => (
                  <div
                    key={idx}
                    onClick={() => applyLabel(idx)}
                    style={{
                      border: '1px solid rgba(255,255,255,0.3)',
                      cursor: 'crosshair',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: '900', color: 'white', textShadow: '1px 1px 2px black',
                      backgroundColor: labelId !== 0 ? `${LABEL_MAP[labelId].color}99` : 'transparent',
                    }}
                  >
                    {labelId !== 0 ? LABEL_MAP[labelId].name : ''}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              Upload stadium image to start labeling
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const btnStyle = (bg) => ({
  backgroundColor: bg, color: 'white', border: 'none', padding: '10px 20px', 
  borderRadius: '4px', cursor: 'pointer', fontWeight: '600', height: 'fit-content'
});