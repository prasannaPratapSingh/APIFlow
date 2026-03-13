import React, { useState } from 'react'
import './style.scss'
import axios from 'axios';
import Editor from "@monaco-editor/react";
import JsonView from 'react18-json-view'

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

const METHOD_COLORS = {
    GET: { bg: '#1a3a2a', text: '#4ade80', border: '#166534' },
    POST: { bg: '#1a2f3a', text: '#38bdf8', border: '#0369a1' },
    PUT: { bg: '#2a2a1a', text: '#facc15', border: '#713f12' },
    PATCH: { bg: '#2a1a2a', text: '#c084fc', border: '#6b21a8' },
    DELETE: { bg: '#3a1a1a', text: '#f87171', border: '#991b1b' },
    HEAD: { bg: '#1a2a2a', text: '#2dd4bf', border: '#0f766e' },
    OPTIONS: { bg: '#2a1f1a', text: '#fb923c', border: '#9a3412' },
};

const KVTable = ({ rows, setRows, placeholder }) => {
    const addRow = () => setRows([...rows, { key: '', value: '', enabled: true }]);
    const removeRow = (i) => setRows(rows.filter((_, idx) => idx !== i));
    const update = (i, field, val) =>
        setRows(rows.map((r, idx) => (idx === i ? { ...r, [field]: val } : r)));

    return (
        <div className="kv-wrap">
            {rows.map((row, i) => (
                <div key={i} className="kv-row">
                    <button
                        className={`kv-toggle${row.enabled ? '' : ' kv-toggle--disabled'}`}
                        onClick={() => update(i, 'enabled', !row.enabled)}
                    >
                        <span className={`kv-dot${row.enabled ? ' kv-dot--on' : ' kv-dot--off'}`} />
                    </button>

                    <input
                        className={`kv-input${!row.enabled ? ' kv-input--disabled' : ''}`}
                        placeholder={`${placeholder} Key`}
                        value={row.key}
                        onChange={e => update(i, 'key', e.target.value)}
                    />
                    <span className="kv-sep">:</span>
                    <input
                        className={`kv-input${!row.enabled ? ' kv-input--disabled' : ''}`}
                        placeholder="Value"
                        value={row.value}
                        onChange={e => update(i, 'value', e.target.value)}
                    />

                    <button className="kv-del" onClick={() => removeRow(i)}>✕</button>
                </div>
            ))}
            <button className="add-row-btn" onClick={addRow}>
                <span className="plus-icon">+</span> Add {placeholder}
            </button>
        </div>
    );
};

const Visualizer = () => {
    const [url, setUrl] = useState('');
    const [method, setMethod] = useState('GET');
    const [activeTab, setActiveTab] = useState('params');
    const [params, setParams] = useState([{ key: '', value: '', enabled: true }]);
    const [headers, setHeaders] = useState([{ key: '', value: '', enabled: true }]);
    const [bodyType, setBodyType] = useState('json');
    const [bodyRaw, setBodyRaw] = useState('');
    const [formBody, setFormBody] = useState([{ key: '', value: '', enabled: true }]);
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [dropOpen, setDropOpen] = useState(false);
    const [elapsed, setElapsed] = useState(null);

    const mc = METHOD_COLORS[method];

    const statusColor = (s) => {
        if (!s) return '#aaa';
        if (s < 300) return '#4ade80';
        if (s < 400) return '#facc15';
        if (s < 500) return '#fb923c';
        return '#f87171';
    };

    const handleSend = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResponse(null);
        const t0 = Date.now();

        

        const enabledParams = params.filter(r => r.enabled && r.key);
        const enabledHeaders = headers.filter(r => r.enabled && r.key);

        let bodyPayload = undefined;
        if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
            if (bodyType === 'json') bodyPayload = bodyRaw;
            else if (bodyType === 'form')
                bodyPayload = formBody
                    .filter(r => r.enabled && r.key)
                    .reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {});
        }

        try {
            const res = await axios.post('http://localhost:5500/api/request', {
                url,
                method,
                params: enabledParams.reduce((a, r) => ({ ...a, [r.key]: r.value }), {}),
                headers: enabledHeaders.reduce((a, r) => ({ ...a, [r.key]: r.value }), {}),
                body: bodyPayload,
            });
            setElapsed(Date.now() - t0);
            setResponse(res.data);
        } catch (err) {
            setElapsed(Date.now() - t0);
            setError(err.response?.data || err.message || 'Request failed');
        } finally {
            setLoading(false);
        }
    };

    const TABS = [
        { id: 'params', label: 'Params', count: params.filter(r => r.key).length },
        { id: 'headers', label: 'Headers', count: headers.filter(r => r.key).length },
        { id: 'body', label: 'Body', count: null },
    ];

    const BODY_TYPES = [
        { id: 'json', label: 'JSON' },
        { id: 'form', label: 'Form' },
        { id: 'raw', label: 'Raw' },
        { id: 'none', label: 'None' },
    ];

    return (
        <div className="visualizer">

            {/* ── Header ── */}
            <div className="app-header">
                <div className="logo">
                    <span className="logo__dot" />
                    <span className="logo__text">APIFlow</span>
                </div>
                <div className="header-sub">API Client</div>
            </div>

            {/* ── URL Bar ── */}
            <form className="url-bar" onSubmit={handleSend}>

                {/* Method Dropdown */}
                <div className="drop-wrap">
                    <button
                        type="button"
                        className="method-btn"
                        style={{ background: mc.bg, color: mc.text, borderColor: mc.border }}
                        onClick={() => setDropOpen(!dropOpen)}
                    >
                        <span>{method}</span>
                        <svg className="chevron" width="10" height="6" viewBox="0 0 10 6">
                            <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                        </svg>
                    </button>

                    {dropOpen && (
                        <div className="dropdown">
                            {METHODS.map(m => (
                                <button
                                    key={m}
                                    type="button"
                                    className="dropdown__item"
                                    style={{
                                        color: METHOD_COLORS[m].text,
                                        background: m === method ? METHOD_COLORS[m].bg : 'transparent',
                                    }}
                                    onClick={() => { setMethod(m); setDropOpen(false); }}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* URL Input */}
                <input
                    type="text"
                    className="url-input"
                    placeholder="https://api.example.com/endpoint"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    spellCheck={false}
                />

                {/* Send Button */}
                <button type="submit" className="send-btn" disabled={loading}>
                    {loading ? (
                        <span className="spinner" />
                    ) : (
                        <>
                            <svg className="send-icon" width="14" height="14" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                            SEND
                        </>
                    )}
                </button>
            </form>

            {/* ── Tabs Panel ── */}
            <div className="panel">
                <div className="tab-bar">
                    {TABS.map(t => (
                        <button
                            key={t.id}
                            type="button"
                            className={`tab${activeTab === t.id ? ' tab--active' : ''}`}
                            onClick={() => setActiveTab(t.id)}
                        >
                            {t.label}
                            {t.count > 0 && <span className="tab__badge">{t.count}</span>}
                        </button>
                    ))}
                </div>

                <div className="tab-content">
                    {activeTab === 'params' && <KVTable rows={params} setRows={setParams} placeholder="Param" />}
                    {activeTab === 'headers' && <KVTable rows={headers} setRows={setHeaders} placeholder="Header" />}

                    {activeTab === 'body' && (
                        <div>
                            <div className="body-type-bar">
                                {BODY_TYPES.map(bt => (
                                    <button
                                        key={bt.id}
                                        type="button"
                                        className={`body-type-btn${bodyType === bt.id ? ' body-type-btn--active' : ''}`}
                                        onClick={() => setBodyType(bt.id)}
                                    >
                                        {bt.label}
                                    </button>
                                ))}
                            </div>

                            {(bodyType === 'json' || bodyType === 'raw') && (
                                <Editor
                                    height="200px"
                                    defaultLanguage="json"
                                    value={bodyRaw}
                                    theme="vs-dark"
                                    options={{
                                        fontSize: 13,
                                        minimap: { enabled: false },
                                        wordWrap: "on",
                                        scrollBeyondLastLine: false,
                                    }}
                                    onChange={(value) => setBodyRaw(value || "")}
                                />
                            )}
                            {bodyType === 'form' && (
                                <KVTable rows={formBody} setRows={setFormBody} placeholder="Field" />
                            )}
                            {bodyType === 'none' && (
                                <div className="empty-note">No body will be sent with this request.</div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Response Panel ── */}
            <div className="response-panel">
                <div className="response-panel__header">
                    <span className="response-panel__title">RESPONSE</span>

                    {response && (
                        <div className="response-meta">
                            <span
                                className="status-pill"
                                style={{
                                    color: statusColor(response.status),
                                    borderColor: statusColor(response.status),
                                }}
                            >
                                {response.status} {response.statusText}
                            </span>
                            {elapsed !== null && <span className="meta-tag">{elapsed}ms</span>}
                            {response.headers?.['content-length'] && (
                                <span className="meta-tag">{response.headers['content-length']} B</span>
                            )}
                        </div>
                    )}
                </div>

                <div className="response-panel__body">
                    {!response && !error && !loading && (
                        <div className="empty-state">
                            <div className="empty-state__icon">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="2" y1="12" x2="22" y2="12" />
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                </svg>
                            </div>
                            <p className="empty-state__text">Fire a request to see the response</p>
                        </div>
                    )}

                    {loading && (
                        <div className="empty-state">
                            <div className="loading-bar">
                                <div className="loading-bar__inner" />
                            </div>
                            <p className="empty-state__text">Sending request...</p>
                        </div>
                    )}

                    {error && !loading && (
                        <pre className="response-pre response-pre--error">
                            {typeof error === 'object' ? JSON.stringify(error, null, 2) : String(error)}
                        </pre>
                    )}

                    {response && !loading && (
                        <JsonView
                            src={response.data ?? response}
                            displayDataTypes={false}
                            enableClipboard={true}
                            style={{
                                fontSize: "13px"
                            }}
                        />
                    )}
                </div>
            </div>

        </div>
    );
};

export default Visualizer;