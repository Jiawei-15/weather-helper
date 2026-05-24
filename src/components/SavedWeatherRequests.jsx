import { useState } from 'react'
import { getExportUrl } from '../services/savedWeatherService'

function formatValue(value, fallback = 'N/A') {
    return value === null || value === undefined || value === '' ? fallback : value
}

function formatDate(value) {
    if (!value) {
        return 'N/A'
    }

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    })
}

export function SavedWeatherRequests({
    records,
    loading,
    errorMessage,
    successMessage,
    deletingId,
    updatingId,
    onDelete,
    onUpdate,
    onRefresh,
}) {
    const [editingId, setEditingId] = useState(null)
    const [editForm, setEditForm] = useState({
        location: '',
        start_date: '',
        end_date: '',
    })

    function startEditing(record) {
        setEditingId(record.id)
        setEditForm({
            location: record.location || '',
            start_date: record.start_date || '',
            end_date: record.end_date || '',
        })
    }

    function cancelEditing() {
        setEditingId(null)
    }

    function updateEditField(field, value) {
        setEditForm((currentForm) => ({
            ...currentForm,
            [field]: value,
        }))
    }

    async function handleEditSubmit(event, id) {
        event.preventDefault()

        try {
            await onUpdate(id, editForm)
            setEditingId(null)
        } catch {
            // The parent component displays the API error message.
        }
    }

    return (
        <section className="saved-section">
            <div className="section-heading saved-heading">
                <div>
                    <p className="eyebrow">Database</p>
                    <h2>Saved Weather Requests</h2>
                </div>

                <div className="saved-actions">
                    <button type="button" onClick={onRefresh} disabled={loading}>
                        Refresh
                    </button>
                    <a href={getExportUrl('json')}>Export JSON</a>
                    <a href={getExportUrl('csv')}>Export CSV</a>
                </div>
            </div>

            {errorMessage && <p className="saved-status error-message">{errorMessage}</p>}
            {successMessage && !errorMessage && (
                <p className="saved-status success-message">{successMessage}</p>
            )}

            <div className="saved-records">
                {loading && records.length === 0 && (
                    <p className="saved-empty">Loading saved weather records...</p>
                )}

                {!loading && records.length === 0 && (
                    <p className="saved-empty">
                        Search a city to save weather data to the backend database.
                    </p>
                )}

                {records.map((record) => {
                    const isEditing = editingId === record.id
                    const isDeleting = deletingId === record.id
                    const isUpdating = updatingId === record.id
                    const isBusy = isDeleting || isUpdating

                    return (
                        <article className="saved-record" key={record.id}>
                            <div>
                                <h3>{record.location}</h3>
                                <p>
                                    {formatValue(record.condition)} -{' '}
                                    {formatValue(record.temperature)} C
                                </p>
                            </div>

                            {isEditing ? (
                                <form
                                    className="saved-edit-form"
                                    onSubmit={(event) =>
                                        handleEditSubmit(event, record.id)
                                    }
                                >
                                    <label>
                                        <span>Location</span>
                                        <input
                                            type="text"
                                            value={editForm.location}
                                            onChange={(event) =>
                                                updateEditField(
                                                    'location',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </label>

                                    <label>
                                        <span>Start Date</span>
                                        <input
                                            type="date"
                                            value={editForm.start_date}
                                            onChange={(event) =>
                                                updateEditField(
                                                    'start_date',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </label>

                                    <label>
                                        <span>End Date</span>
                                        <input
                                            type="date"
                                            value={editForm.end_date}
                                            onChange={(event) =>
                                                updateEditField(
                                                    'end_date',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </label>

                                    <div className="saved-edit-actions">
                                        <button type="submit" disabled={isUpdating}>
                                            {isUpdating ? 'Saving...' : 'Save'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={cancelEditing}
                                            disabled={isUpdating}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <dl>
                                        <div>
                                            <dt>Start</dt>
                                            <dd>{formatDate(record.start_date)}</dd>
                                        </div>
                                        <div>
                                            <dt>End</dt>
                                            <dd>{formatDate(record.end_date)}</dd>
                                        </div>
                                        <div>
                                            <dt>Humidity</dt>
                                            <dd>{formatValue(record.humidity)}%</dd>
                                        </div>
                                        <div>
                                            <dt>Wind</dt>
                                            <dd>{formatValue(record.wind_speed)} km/h</dd>
                                        </div>
                                        <div>
                                            <dt>Source</dt>
                                            <dd>{formatValue(record.source)}</dd>
                                        </div>
                                    </dl>

                                    <div className="saved-record-actions">
                                        <button
                                            type="button"
                                            onClick={() => startEditing(record)}
                                            disabled={isBusy}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(record.id)}
                                            disabled={isBusy}
                                        >
                                            {isDeleting ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </article>
                    )
                })}
            </div>
        </section>
    )
}
