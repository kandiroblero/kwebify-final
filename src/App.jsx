import { useEffect, useState } from 'react'
import { BrowserRouter, NavLink, Link, Routes, Route } from 'react-router-dom'
import { House, MessageSquare, Bell, Files, CircleCheck, Search, Hash, Send, MoreVertical, SmilePlus, Plus, Smile } from 'lucide-react'
import './App.css'

// PPL
const people = ['Ava Jones', 'Bella Parks', 'Bryan Allen', 'Faith Douglas', 'Kim Dean', 'Nathan Brown']
const channels = [
  'general', 'announcements', 'design-team',
  'team1', 'team2', 'team3', 'marketing-team'
]

// ACCOUNT&PPL
const myName = 'Kandi Roblero'
const avaGreeting = "Good morning everyone. Let's have a great week, and reminder that we have lunch catering this friday!"

// Update Ava
function updateAvaGreeting(messages) {
  return messages.map(message => {
    if (message.id === 1 && message.room === 'general' && message.author === 'Ava Jones' &&
        message.text === 'Good morning, everyone! Welcome to KWebify.') {
      return { ...message, text: avaGreeting }
    }
    return message
  })
}
const avatarColors = {
  'Kandi Roblero': '#e4388b', // Pink
  'Ava Jones': '#9060ce',     // Purple
  'Bella Parks': '#d34c8a',   // Rose
  'Bryan Allen': '#377fd3',   // Blue
  'Faith Douglas': '#d88b32', // Orange
  'Kim Dean': '#25965f',      // Green
  'Nathan Brown': '#18a0a9'   // Teal
}

// PFP COLORING AND INITIALS
function Avatar({ name }) {
  const displayName = name === 'You' ? myName : name
  const initials = displayName.split(' ').map(word => word[0]).join('')
  return (
    <div className="avatar" style={{ backgroundColor: avatarColors[displayName] }}>
      {initials}
    </div>
  )
}

// THREE DOT MENU
function Message({ message, addMessage, editMessage, deleteMessage, reactToMessage, parentId }) {
  const [showMenu, setShowMenu] = useState(false)
  const [showEmojis, setShowEmojis] = useState(false)
  const [showReply, setShowReply] = useState(false)
  const [replyText, setReplyText] = useState('')
  const isMyMessage = message.author === 'You' || message.author === myName

  function handleEdit() {
    const newText = prompt('Edit your message:', message.text)
    if (newText && newText.trim()) editMessage(message.id, newText.trim())
    setShowMenu(false)
  }

  function handleDelete() {
    if (confirm('Delete this message?')) deleteMessage(message.id)
    setShowMenu(false)
  }

  function handleReply(event) {
    event.preventDefault()
    if (!replyText.trim()) return
    
    addMessage(message.room, replyText.trim(), parentId || message.id)
    setReplyText('')
    setShowReply(false)
  }

  return (
    <>
      <div className="message">
        <Avatar name={message.author} />
        <div className="message-text">
          <div className="message-details">
            <strong>{message.author === 'You' ? myName : message.author}</strong>
            <small>{message.time}</small>
            {message.edited && <small>(edited)</small>}
          </div>
          <p>{message.text}</p>
          <div className="reaction-row">
            {/* REACTIONS */}
            {(message.reactions || []).map(emoji => (
              <button
                type="button"
                className="reaction-pill"
                key={emoji}
                title="Remove reaction"
                onClick={() => reactToMessage(message.id, emoji)}
              >
                {emoji} <span>1</span>
              </button>
            ))}
            <div className="emoji-control">
              <button
                type="button"
                className="emoji-button"
                title="Add reaction"
                aria-label="Add reaction"
                onClick={() => setShowEmojis(!showEmojis)}
              >
                <SmilePlus size={16} />
              </button>
              {showEmojis && (
                <div className="emoji-picker">
                  {['👍', '❤️', '😂', '🎉'].map(emoji => (
                    <button
                      type="button"
                      key={emoji}
                      title={'React with ' + emoji}
                      onClick={() => {
                        reactToMessage(message.id, emoji)
                        setShowEmojis(false)
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="message-options">
          <button
            type="button"
            className="small-button"
            onClick={() => setShowMenu(!showMenu)}
            title="Message options"
            aria-label="Message options"
          >
            <MoreVertical size={15} />
          </button>
          {showMenu && (
            <div className="options-menu">
              <button type="button" onClick={() => { setShowReply(true); setShowMenu(false) }}>Reply</button>
              {isMyMessage && (
                <>
                  <button type="button" onClick={handleEdit}>Edit message</button>
                  <button type="button" onClick={handleDelete}>Delete message</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {showReply && (
        <form className="reply-composer" onSubmit={handleReply}>
          <input
            autoFocus
            value={replyText}
            onChange={event => setReplyText(event.target.value)}
            placeholder="Write a reply..."
            aria-label="Write a reply"
          />
          <button type="submit" disabled={!replyText.trim()}>Reply</button>
          <button type="button" className="reply-cancel" onClick={() => setShowReply(false)}>Cancel</button>
        </form>
      )}
    </>
  )
}


function Chat({ title, room, messages, addMessage, editMessage, deleteMessage, reactToMessage }) {
  const [draft, setDraft] = useState('')
  const isChannel = !room.startsWith('dm:')
  const roomMessages = messages.filter(message => message.room === room)

  function handleSend(event) {
    event.preventDefault()
    if (draft.trim() === '') return
    addMessage(room, draft.trim())
    setDraft('')
  }

  return (
    <main className="chat">
      <div className="chat-header">
        <h2>{isChannel ? <Hash size={21} /> : <Avatar name={title} />}{title}</h2>
        <div className="chat-tabs"><span className="selected-tab">● Messages</span><span>Files & links</span></div>
      </div>
      <div className="chat-history">
        <h2>{isChannel ? '# ' + title : title}</h2>
        <p className="muted">{isChannel ? 'This is the start of the #' + title + ' channel.' : 'Your conversation with ' + title + '.'}</p>
        <div className="date-divider"><span>Messages</span></div>
        {roomMessages.filter(message => !message.replyTo).map(message => (
          <div key={message.id}>
            <Message message={message} addMessage={addMessage} editMessage={editMessage} deleteMessage={deleteMessage} reactToMessage={reactToMessage} />
            {/* Replies appear under the message they belong to. */}
            {roomMessages.filter(reply => reply.replyTo === message.id).length > 0 && (
              <div className="thread-replies">
                {roomMessages.filter(reply => reply.replyTo === message.id).map(reply => (
                  <Message
                    key={reply.id}
                    message={reply}
                    parentId={message.id}
                    addMessage={addMessage}
                    editMessage={editMessage}
                    deleteMessage={deleteMessage}
                    reactToMessage={reactToMessage}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <form className="composer" onSubmit={handleSend}>
        <div className="composer-tools">B &nbsp; <i>I</i> &nbsp; U &nbsp; ≡ &nbsp; 🔗</div>
        <input value={draft} onChange={event => setDraft(event.target.value)} placeholder={'Message ' + (isChannel ? '#' : '') + title} aria-label="Write a message" />
        <div className="composer-bottom">
          <span><Plus size={17} /> <Smile size={17} /></span>
          <button disabled={!draft.trim()} type="submit" title="Send message"><Send size={19} /></button>
        </div>
      </form>
    </main>
  )
}

function Home({ messages, addMessage, editMessage, deleteMessage, reactToMessage, search, openDM }) {
  const [channel, setChannel] = useState('general')

  return (
    <div className="page-columns">
      <aside className="workspace-sidebar">
        <div className="workspace-title"><div className="wordmark">KWEB</div><h3>KWebify ▾</h3></div>
        <p className="sidebar-label">☆ Starred</p>
        <p className="sidebar-label">⌄ Channels</p>
        {channels.filter(name => name.includes(search.toLowerCase())).map(name => (
          <button key={name} className={'sidebar-item ' + (channel === name ? 'chosen' : '')} onClick={() => setChannel(name)}><Hash size={16} />{name}</button>
        ))}
        <p className="sidebar-label">⌄ Direct messages</p>
        {people.filter(name => name.toLowerCase().includes(search.toLowerCase())).map(name => (
          <Link to="/dms" className="sidebar-item" key={name} onClick={() => openDM(name)}><Avatar name={name} />{name}</Link>
        ))}
      </aside>
      <Chat key={channel} title={channel} room={channel} messages={messages} addMessage={addMessage} editMessage={editMessage} deleteMessage={deleteMessage} reactToMessage={reactToMessage} />
    </div>
  )
}

function DirectMessages({ person, choosePerson, messages, addMessage, editMessage, deleteMessage, reactToMessage, search }) {
  return (
    <div className="page-columns">
      <aside className="workspace-sidebar">
        <div className="workspace-title"><div className="wordmark">KWEB</div><h3>Direct messages</h3></div>
        <p className="sidebar-label">Conversations</p>
        {people.filter(name => name.toLowerCase().includes(search.toLowerCase())).map(name => (
          <button key={name} onClick={() => choosePerson(name)} className={'sidebar-item dm-person ' + (person === name ? 'chosen' : '')}>
            <Avatar name={name} /><span>{name}<small>View conversation</small></span>
          </button>
        ))}
      </aside>
      <Chat key={person} title={person} room={'dm:' + person} messages={messages} addMessage={addMessage} editMessage={editMessage} deleteMessage={deleteMessage} reactToMessage={reactToMessage} />
    </div>
  )
}

const startingNotifications = [
  { id: 1, name: 'Bella Parks', text: 'Mentioned @here in #general: Our meeting is tomorrow.', unread: true, link: '/' },
  { id: 2, name: 'Ava Jones', text: 'Sent you a direct message about the KWebify project.', unread: true, link: '/dms' },
  { id: 3, name: 'Kim Dean', text: 'Shared a homepage design update in #design-team.', unread: false, link: '/' },
]

function Activity() {
  const [notifications, setNotifications] = useState(startingNotifications)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const visible = notifications.filter(note => !unreadOnly || note.unread)

  function markRead(id) {
    setNotifications(notifications.map(note => note.id === id ? { ...note, unread: !note.unread } : note))
  }

  function dismiss(id) {
    setNotifications(notifications.filter(note => note.id !== id))
  }

  return (
    <main className="activity-page">
      <div className="activity-heading"><h2>Activity</h2><div className="chat-tabs"><span className="selected-tab">All</span><span>@ Mentions</span><span>DMs</span></div></div>
      <div className="activity-filter"><button onClick={() => setUnreadOnly(!unreadOnly)}>{unreadOnly ? 'Show all' : 'Unreads only'}</button></div>
      {visible.length === 0 && <p className="empty">No notifications to show.</p>}
      {visible.map(note => (
        <div key={note.id} className={'notification ' + (note.unread ? 'unread' : '')}>
          <Avatar name={note.name} />
          <div className="notification-text"><strong>{note.name}</strong><p>{note.text}</p><Link to={note.link}>View conversation</Link></div>
          <button onClick={() => markRead(note.id)}>{note.unread ? 'Mark read' : 'Mark unread'}</button>
          <button onClick={() => dismiss(note.id)}>Dismiss</button>
        </div>
      ))}
    </main>
  )
}

function App() {
  const [messages, setMessages] = useState([])
  const [person, setPerson] = useState('Ava Jones')
  const [search, setSearch] = useState('')

  //SAVED MSGS
  useEffect(() => {
    const saved = localStorage.getItem('kwebify-simple-messages')
    if (saved) {
      try {
        const storedMessages = JSON.parse(saved)
        const updatedMessages = updateAvaGreeting(storedMessages)
        setMessages(updatedMessages)
        // Keep the new greeting saved, including after refreshing the page.
        localStorage.setItem('kwebify-simple-messages', JSON.stringify(updatedMessages))
        return
      } catch {
        localStorage.removeItem('kwebify-simple-messages')
      }
    }
    fetch('/messages.json')
      .then(response => response.json())
      .then(data => setMessages(updateAvaGreeting(data)))
      .catch(() => console.log('Could not load sample messages'))
  }, [])

  
  function saveMessages(updated) {
    setMessages(updated)
    localStorage.setItem('kwebify-simple-messages', JSON.stringify(updated))
  }

  // CREATE MSG
  function addMessage(room, text, replyTo = null) {
    const newMessage = {
      id: Date.now(), room: room, author: myName, text: text,
      replyTo: replyTo,
      time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    }
    saveMessages([...messages, newMessage])
  }

  // UPDATE MSG
  function editMessage(id, text) {
    saveMessages(messages.map(message => message.id === id ? { ...message, text: text, edited: true } : message))
  }

  // REACT: Add or remove one emoji on a message (one per emoji).
  function reactToMessage(id, emoji) {
    const updated = messages.map(message => {
      if (message.id !== id) return message
      const reactions = message.reactions || []
      const next = reactions.includes(emoji)
        ? reactions.filter(item => item !== emoji)
        : [...reactions, emoji]
      return { ...message, reactions: next }
    })
    saveMessages(updated)
  }

  // DELETE MSG
  function deleteMessage(id) {
    saveMessages(messages.filter(message => message.id !== id && message.replyTo !== id))
  }

  return (
    <BrowserRouter>
      <div className="slack-app">
        <header className="topbar"><span>‹ &nbsp; › &nbsp; ◷</span><div className="top-search"><Search size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search KWebify people and channels" /></div><div className="top-profile">KR</div></header>
        <div className="app-body">
          <nav className="nav-rail">
            <div className="rail-logo">K</div>
            <NavLink to="/" end><House size={21} />Home</NavLink>
            <NavLink to="/dms"><MessageSquare size={21} />DMs</NavLink>
            <NavLink to="/activity"><Bell size={21} />Activity</NavLink>
            {/* Decorative navigation items, like Slack. No extra pages needed. */}
            <div className="rail-display"><Files size={21} />Files</div>
            <div className="rail-display"><CircleCheck size={21} />To-dos</div>
            <div className="rail-footer"><Avatar name={myName} /></div>
          </nav>
          <Routes>
            <Route path="/" element={<Home messages={messages} addMessage={addMessage} editMessage={editMessage} deleteMessage={deleteMessage} reactToMessage={reactToMessage} search={search} openDM={setPerson} />} />
            <Route path="/dms" element={<DirectMessages person={person} choosePerson={setPerson} messages={messages} addMessage={addMessage} editMessage={editMessage} deleteMessage={deleteMessage} reactToMessage={reactToMessage} search={search} />} />
            <Route path="/activity" element={<Activity />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
