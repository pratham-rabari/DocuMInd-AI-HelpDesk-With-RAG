import { useCallback, useEffect, useRef, useState } from 'react'
import { FileText, HardDrive, MessageSquare, Plus, Search, Trash2, X } from 'lucide-react'

import { sendFile, getDocuments } from '../../../services/sendFile'
import './Dashboard.css'

const tabs = [
  { id: 'knowledge-base', label: 'Knowledge Base' },
  { id: 'token-analytics', label: 'Token Analytics' },
]



function Dashboard() {
  const [activeTab, setActiveTab] = useState('knowledge-base')
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState(null)
  const [documents, setDocuments] = useState([])
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(true)
  const [documentsError, setDocumentsError] = useState(null)
  const [totalSize, setTotalSize] = useState(0);
  const tabButtonRefs = useRef([])

  const stats = [
    { label: 'Total Documents', value: isDocumentsLoading ? 'Loading...' : documents.length, icon: FileText },
    { label: 'Total Size', value: isDocumentsLoading ? 'Loading...' : `${totalSize.toFixed(2)} KB`, icon: HardDrive },
    { label: 'Total Conversations', value: isDocumentsLoading ? 'Loading...' : '1,248', icon: MessageSquare },
    { label: 'Unanswered Questions', value: isDocumentsLoading ? 'Loading...' : '24', icon: Search },
  ]

  const loadDocuments = useCallback(async () => {
    setIsDocumentsLoading(true)
    setDocumentsError(null)

    try {
      const response = await getDocuments()
      if (!response.ok) throw new Error('Failed to fetch documents')

      const result = await response.json()
      if (!Array.isArray(result)) throw new Error('Invalid documents response')

      setDocuments(result)

      setTotalSize(
        result.reduce((total, doc) => total + Number(doc.documentsize || 0), 0)
      )
    } catch {
      setDocumentsError('Unable to load uploaded documents.')
    } finally {
      setIsDocumentsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  async function handleUpload(event) {
    event.preventDefault()

    if (!selectedFile || isUploading) return

    setIsUploading(true)

    try {
      const response = await sendFile(selectedFile, fileName)

      setUploadMessage({
        type: response.status === 200 ? 'success' : 'error',
        text:
          response.status === 200
            ? 'Document uploaded successfully.'
            : 'Something went wrong while uploading the document.',
      })
      if (response.status === 200) await loadDocuments()
      setIsUploadOpen(false)
    } catch {
      setUploadMessage({
        type: 'error',
        text: 'Something went wrong while uploading the document.',
      })
      setIsUploadOpen(false)
    } finally {
      setIsUploading(false)
    }
  }

  function handleTabKeyDown(event, currentIndex) {
    let nextIndex

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex + tabs.length - 1) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }

    if (nextIndex !== undefined) {
      event.preventDefault()
      setActiveTab(tabs[nextIndex].id)
      tabButtonRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div className="dashboard">
      {uploadMessage && (
        <div
          aria-live="polite"
          className={`dashboard__alert dashboard__alert--${uploadMessage.type}`}
          role={uploadMessage.type === 'error' ? 'alert' : 'status'}
        >
          {uploadMessage.text}
        </div>
      )}

      <header className="dashboard__header">
        <div>
          <p className="dashboard__eyebrow">OVERVIEW</p>
          <h1 className="dashboard__title">Knowledge Base</h1>
          <p className="dashboard__subtitle">
            Manage your documents and keep your support knowledge up to date.
          </p>
        </div>
        <button
          className="dashboard__add-button"
          onClick={() => {
            setUploadMessage(null)
            setIsUploadOpen(true)
          }}
          type="button"
        >
          <Plus aria-hidden="true" size={18} />
          <span>Add Document</span>
        </button>
      </header>

      {isUploadOpen && (
        <div
          className="dashboard__modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsUploadOpen(false)
          }}
        >
          <section
            aria-labelledby="dashboard-upload-title"
            aria-modal="true"
            className="dashboard__upload-modal"
            role="dialog"
          >
            <div className="dashboard__upload-header">
              <h2 className="dashboard__card-title" id="dashboard-upload-title">
                Add a document
              </h2>
              <button
                aria-label="Close upload dialog"
                className="dashboard__modal-close"
                onClick={() => setIsUploadOpen(false)}
                type="button"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <form className="dashboard__upload-form" onSubmit={handleUpload}>
              <label className="dashboard__upload-field">
                <span>File</span>
                <input
                  accept=".pdf,.docx,.txt"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  required
                  type="file"
                />
              </label>
              <label className="dashboard__upload-field">
                <span>Filename</span>
                <input
                  onChange={(event) => setFileName(event.target.value)}
                  placeholder="Enter a filename"
                  required
                  type="text"
                  value={fileName}
                />
              </label>
              <button
                className="dashboard__add-button dashboard__submit-button"
                disabled={isUploading}
                type="submit"
              >
                {isUploading ? 'Uploading...' : 'Upload document'}
              </button>
            </form>
          </section>
        </div>
      )}

      <div aria-label="Admin dashboard sections" className="dashboard__tabs" role="tablist">
        {tabs.map((tab, index) => (
          <button
            aria-controls={`dashboard-panel-${tab.id}`}
            aria-selected={activeTab === tab.id}
            className={`dashboard__tab${activeTab === tab.id ? ' dashboard__tab--active' : ''}`}
            id={`dashboard-tab-${tab.id}`}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            ref={(element) => {
              tabButtonRefs.current[index] = element
            }}
            role="tab"
            tabIndex={activeTab === tab.id ? 0 : -1}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section
        aria-labelledby="dashboard-tab-knowledge-base"
        className="dashboard__tabpanel"
        hidden={activeTab !== 'knowledge-base'}
        id="dashboard-panel-knowledge-base"
        role="tabpanel"
        tabIndex={0}
      >
        <div className="dashboard__stats">
          {stats.map(({ label, value, icon: Icon }) => (
            <article className="dashboard__stat-card" key={label}>
              <span aria-hidden="true" className="dashboard__stat-icon">
                <Icon size={18} />
              </span>
              <p className="dashboard__stat-label">{label}</p>
              <p className="dashboard__stat-value">{value}</p>
            </article>
          ))}
        </div>

        <div className="dashboard__sections">
          <section aria-labelledby="uploaded-documents-title" className="dashboard__card">
            <div className="dashboard__card-header">
              <div>
                <h2 className="dashboard__card-title" id="uploaded-documents-title">
                  Uploaded Documents
                </h2>
                <p className="dashboard__card-description">
                  Browse and manage your knowledge sources.
                </p>
              </div>
              <span className="dashboard__count">128</span>
            </div>

            <label className="dashboard__search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search uploaded documents"
                placeholder="Search documents"
                type="search"
              />
            </label>

            <div
              aria-label="Uploaded documents"
              className="dashboard__table-scroll"
              role="region"
              tabIndex={0}
            >
              <table className="dashboard__table">
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Name</th>
                    <th scope="col">Size</th>
                    <th scope="col">Upload Date</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isDocumentsLoading ? (
                    <tr>
                      <td className="dashboard__empty-row" colSpan="5">Loading documents...</td>
                    </tr>
                  ) : documentsError ? (
                    <tr>
                      <td className="dashboard__empty-row" colSpan="5">{documentsError}</td>
                    </tr>
                  ) : documents.length === 0 ? (
                    <tr>
                      <td className="dashboard__empty-row" colSpan="5">
                        No documents uploaded yet.
                      </td>
                    </tr>
                  ) : (
                    documents.map((document) => (
                      <tr key={document.id}>
                        <td>{document.id}</td>
                        <td>{document.documentname}</td>
                        <td>{document.documentsize} KB</td>
                        <td>
                          {document.uploaddate
                            ? new Date(document.uploaddate).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>
                          <button
                            aria-label={`Delete ${document.documentname}`}
                            className="dashboard__delete-button"
                            type="button"
                          >
                            <Trash2 aria-hidden="true" size={16} />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="unanswered-questions-title" className="dashboard__card">
            <div className="dashboard__card-header">
              <div>
                <h2 className="dashboard__card-title" id="unanswered-questions-title">
                  Unanswered Questions
                </h2>
                <p className="dashboard__card-description">
                  Questions that may need new source material.
                </p>
              </div>
              <span className="dashboard__count dashboard__count--accent">24</span>
            </div>
            <div className="dashboard__question-placeholder">
              <span aria-hidden="true" className="dashboard__question-mark">?</span>
              <p>Unanswered questions will appear here.</p>
            </div>
          </section>
        </div>
      </section>

      <section
        aria-labelledby="dashboard-tab-token-analytics"
        className="dashboard__tabpanel"
        hidden={activeTab !== 'token-analytics'}
        id="dashboard-panel-token-analytics"
        role="tabpanel"
        tabIndex={0}
      >
        <div className="dashboard__placeholder">
          <h2>Token Analytics</h2>
          <p>Token usage analytics will appear here.</p>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
