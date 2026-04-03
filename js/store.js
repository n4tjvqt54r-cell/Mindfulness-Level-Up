const STORAGE_KEY = 'mindfulness-level-up';

function getDefaultData() {
  return {
    version: 1,
    user: { name: '', createdAt: new Date().toISOString() },
    areas: {
      wife: { xp: 0, log: [] },
      health: { xp: 0, log: [] },
      confidence: { xp: 0, log: [] },
      work: { xp: 0, log: [] }
    },
    habits: [],
    routines: {
      morning: { steps: [], completions: {} },
      evening: { steps: [], completions: {} }
    },
    journal: [],
    checkins: {},
    settings: { theme: 'dark' }
  };
}

class Store {
  constructor() {
    this._data = null;
    this._listeners = [];
    this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this._data = raw ? JSON.parse(raw) : getDefaultData();
    } catch {
      this._data = getDefaultData();
    }
  }

  _save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._data));
    this._listeners.forEach(fn => fn(this._data));
  }

  get(path) {
    if (!path) return this._data;
    const keys = path.split('.');
    let val = this._data;
    for (const k of keys) {
      if (val == null) return undefined;
      val = val[k];
    }
    return val;
  }

  set(path, value) {
    const keys = path.split('.');
    let obj = this._data;
    for (let i = 0; i < keys.length - 1; i++) {
      if (obj[keys[i]] == null) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    this._save();
  }

  push(path, item) {
    const arr = this.get(path);
    if (Array.isArray(arr)) {
      arr.push(item);
      this._save();
    }
  }

  onChange(fn) {
    this._listeners.push(fn);
    return () => {
      this._listeners = this._listeners.filter(l => l !== fn);
    };
  }

  exportData() {
    return JSON.stringify(this._data, null, 2);
  }

  importData(json) {
    try {
      const data = JSON.parse(json);
      if (data.version) {
        this._data = data;
        this._save();
        return true;
      }
    } catch { /* ignore */ }
    return false;
  }

  reset() {
    this._data = getDefaultData();
    this._save();
  }

  today() {
    return new Date().toLocaleDateString('en-CA');
  }
}

export const store = new Store();
