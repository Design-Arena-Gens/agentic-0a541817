import { useEffect, useMemo, useState } from 'react';

const initialForm = {
  plateNumber: '',
  loadedWeight: '',
  emptyWeight: '',
  netWeight: '',
  date: '',
  price: '',
  checkNumber: ''
};

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [entries, setEntries] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loaded = Number(form.loadedWeight) || 0;
    const empty = Number(form.emptyWeight) || 0;
    const net = loaded - empty;
    setForm(prev => ({ ...prev, netWeight: net ? net.toFixed(2) : '' }));
  }, [form.loadedWeight, form.emptyWeight]);

  const handleChange = event => {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleQuickSum = value => {
    setForm(prev => ({ ...prev, price: value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = event => {
    event.preventDefault();
    const payload = {
      id: editingId || crypto.randomUUID(),
      plateNumber: form.plateNumber.trim(),
      loadedWeight: form.loadedWeight ? Number(form.loadedWeight).toFixed(2) : '',
      emptyWeight: form.emptyWeight ? Number(form.emptyWeight).toFixed(2) : '',
      netWeight: form.netWeight ? Number(form.netWeight).toFixed(2) : '',
      date: form.date,
      price: form.price ? Number(form.price).toLocaleString() : '',
      checkNumber: form.checkNumber.trim()
    };

    if (!payload.plateNumber || !payload.loadedWeight || !payload.emptyWeight || !payload.date) {
      return;
    }

    setEntries(prev => {
      if (editingId) {
        return prev.map(item => (item.id === editingId ? payload : item));
      }
      return [payload, ...prev];
    });

    resetForm();
  };

  const handleEdit = id => {
    const target = entries.find(item => item.id === id);
    if (!target) return;
    setForm({
      plateNumber: target.plateNumber,
      loadedWeight: target.loadedWeight,
      emptyWeight: target.emptyWeight,
      netWeight: target.netWeight,
      date: target.date,
      price: target.price.replace(/,/g, ''),
      checkNumber: target.checkNumber
    });
    setEditingId(id);
  };

  const handleDelete = id => {
    setEntries(prev => prev.filter(item => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const filteredEntries = useMemo(() => {
    if (!searchTerm) return entries;
    const lower = searchTerm.toLowerCase();
    return entries.map(item => {
      const match = Object.values(item).some(value =>
        String(value).toLowerCase().includes(lower)
      );
      return { ...item, match };
    });
  }, [entries, searchTerm]);

  const anySearch = Boolean(searchTerm);

  return (
    <div className="page-overlay">
      <header className="main-card">
        <div className="top-bar">
          <div className="logo-area">
            <div className="logo-circle">🐪</div>
            <div className="branding">
              <h1>Desert Weighbridge</h1>
              <span>Plate intelligence for caravan logistics</span>
            </div>
          </div>
          <div className="utility-group">
            <div className="search-bar">
              <span role="img" aria-label="moon">🌙</span>
              <input
                type="search"
                placeholder="Search entries"
                value={searchTerm}
                onChange={event => setSearchTerm(event.target.value)}
              />
            </div>
            <div className="alarm-indicator">Active Alarm</div>
          </div>
        </div>
        <div className="control-tags">
          <span className="control-tag">Add</span>
          <span className="control-tag">Delete</span>
          <span className="control-tag">Edit</span>
          <span className="control-tag">Relay</span>
        </div>
      </header>

      <main className="main-card">
        <form onSubmit={handleSubmit}>
          <div className="forms-grid">
            <div className="form-field">
              <label htmlFor="plateNumber">Plate Number</label>
              <input
                id="plateNumber"
                name="plateNumber"
                value={form.plateNumber}
                onChange={handleChange}
                placeholder="Enter plate"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="checkNumber">Check Number</label>
              <input
                id="checkNumber"
                name="checkNumber"
                value={form.checkNumber}
                onChange={handleChange}
                placeholder="Add-on check number"
              />
            </div>

            <div className="form-field">
              <label htmlFor="loadedWeight">Yuk bilan (Kg)</label>
              <input
                type="number"
                step="0.01"
                id="loadedWeight"
                name="loadedWeight"
                value={form.loadedWeight}
                onChange={handleChange}
                placeholder="Loaded weight"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="emptyWeight">Yuksiz (Kg)</label>
              <input
                type="number"
                step="0.01"
                id="emptyWeight"
                name="emptyWeight"
                value={form.emptyWeight}
                onChange={handleChange}
                placeholder="Empty weight"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="netWeight">Sof Vazn (Kg)</label>
              <input
                type="text"
                id="netWeight"
                name="netWeight"
                value={form.netWeight}
                readOnly
                placeholder="Auto-calculated"
              />
            </div>

            <div className="form-field">
              <label htmlFor="date">Date</label>
              <input
                type="date"
                id="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="price">Summa</label>
              <input
                type="number"
                id="price"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 30000"
              />
              <div className="button-set">
                <button type="button" className="action-button secondary-btn" onClick={() => handleQuickSum('30000')}>
                  <span className="dot" />30,000
                </button>
                <button type="button" className="action-button secondary-btn" onClick={() => handleQuickSum('40000')}>
                  <span className="dot" />40,000
                </button>
              </div>
            </div>
          </div>

          <div className="button-set">
            <button type="submit" className="action-button primary-btn">
              <span className="dot" />{editingId ? 'Update Entry' : 'Add Entry'}
            </button>
            <button type="button" className="action-button secondary-btn" onClick={resetForm}>
              <span className="dot" />Clear Form
            </button>
            <button type="button" className="action-button secondary-btn" onClick={() => window.print()}>
              <span className="dot" />Print
            </button>
            <button type="button" className="action-button danger-btn" onClick={() => window.location.reload()}>
              <span className="dot" />Reload
            </button>
          </div>
        </form>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Plate_Number</th>
                <th>Check_Number</th>
                <th>Yuk_bilan</th>
                <th>Yuksiz</th>
                <th>Sof_Vazin</th>
                <th>Sana (Date)</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '28px' }}>
                    No records yet. Add a new entry to get started.
                  </td>
                </tr>
              )}
              {filteredEntries.map(item => {
                const isMatch = anySearch ? item.match : false;
                const rowClass = isMatch ? 'match' : '';
                return (
                  <tr key={item.id} className={rowClass}>
                    <td>{item.plateNumber}</td>
                    <td>{item.checkNumber || '—'}</td>
                    <td>{item.loadedWeight}</td>
                    <td>{item.emptyWeight}</td>
                    <td>{item.netWeight}</td>
                    <td>{item.date}</td>
                    <td>{item.price}</td>
                    <td>
                      <div className="utility-group">
                        <button
                          type="button"
                          className="action-button secondary-btn"
                          onClick={() => handleEdit(item.id)}
                        >
                          <span className="dot" />Edit
                        </button>
                        <button
                          type="button"
                          className="action-button danger-btn"
                          onClick={() => handleDelete(item.id)}
                        >
                          <span className="dot" />Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
