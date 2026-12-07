import { useEffect, useState } from "react";
import "./App.css";

const API = "https://jsonplaceholder.typicode.com";

function UsersList({ users, loading, error }) {
    const [openUserId, setOpenUserId] = useState(null);
    const [posts, setPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(false);

    const [postTitle, setPostTitle] = useState("");
    const [postBody, setPostBody] = useState("");

    function handleShowPosts(userId) {
        if (openUserId === userId) {
            setOpenUserId(null);
            return;
        }
        setOpenUserId(userId);
        setPosts([]);
        setPostsLoading(true);

        fetch(`${API}/posts?userId=${userId}`)
            .then((res) => res.json())
            .then((data) => setPosts(data))
            .finally(() => setPostsLoading(false));
    }

    function handleAddPost(event) {
        event.preventDefault();
        if (!postTitle || !postBody) return;

        const newPost = {
            id: Date.now(),
            title: postTitle,
            body: postBody,
        };

        setPosts([...posts, newPost]);
        setPostTitle("");
        setPostBody("");
    }

    if (loading) return <div className="status">Загружаем...</div>;
    if (error) return <div className="status error">{error}</div>;

    return (
        <section className="panel">
            <h2>Пользователи</h2>
            <ul className="users-list">
                {users.map((user) => (
                    <li key={user.id} className="user-card">
                        <div className="user-main">
                            <div>
                                <h3>{user.name}</h3>
                                <p className="muted">@{user.username}</p>
                                <p>{user.email}</p>
                            </div>
                            <button className="ghost-button" onClick={() => handleShowPosts(user.id)}>
                                {openUserId === user.id ? "Скрыть посты" : "Показать посты"}
                            </button>
                        </div>

                        {openUserId === user.id && (
                            <div className="posts-block">
                                {postsLoading && <p className="muted">Загружаем посты...</p>}

                                <ul className="posts-list">
                                    {posts.map((post) => (
                                        <li key={post.id}>
                                            <h4>{post.title}</h4>
                                            <p>{post.body}</p>
                                        </li>
                                    ))}
                                </ul>

                                <form className="add-post-form" onSubmit={handleAddPost}>
                                    <input
                                        type="text"
                                        placeholder="Заголовок"
                                        value={postTitle}
                                        onChange={(e) => setPostTitle(e.target.value)}
                                    />
                                    <textarea
                                        placeholder="Текст поста"
                                        value={postBody}
                                        onChange={(e) => setPostBody(e.target.value)}
                                    />
                                    <button type="submit" className="small-btn">Добавить пост</button>
                                </form>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}

function AddUserForm({ onUserAdded }) {
    const [form, setForm] = useState({ name: "", username: "", email: "" });
    const [errors, setErrors] = useState({});
    const [isSending, setIsSending] = useState(false);
    const [response, setResponse] = useState(null);

    function handleChange(event) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    function validate() {
        const err = {};
        if (!form.name) err.name = "Введите имя";
        if (!form.username) err.username = "Введите username";
        if (!form.email.includes("@")) err.email = "Неверный email";
        setErrors(err);
        return Object.keys(err).length === 0;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!validate()) return;

        setIsSending(true);
        setResponse(null);

        try {
            const res = await fetch(`${API}/users`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();

            setResponse(data);
            onUserAdded(data);
            setForm({ name: "", username: "", email: "" });
        } catch (e) {
            alert("Ошибка отправки");
        } finally {
            setIsSending(false);
        }
    }

    return (
        <section className="panel">
            <h2>Добавить пользователя</h2>
            <form className="user-form" onSubmit={handleSubmit}>
                <label>
                    Имя
                    <input name="name" value={form.name} onChange={handleChange} />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                </label>
                <label>
                    Username
                    <input name="username" value={form.username} onChange={handleChange} />
                    {errors.username && <span className="field-error">{errors.username}</span>}
                </label>
                <label>
                    Email
                    <input name="email" value={form.email} onChange={handleChange} />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                </label>
                <button className="primary-button" disabled={isSending}>
                    {isSending ? "Отправка..." : "Создать"}
                </button>

                {response && (
                    <div className="result-block">
                        <p>Успех! Ответ сервера:</p>
                        <pre>{JSON.stringify(response, null, 2)}</pre>
                    </div>
                )}
            </form>
        </section>
    );
}

export default function App() {
    const [activeTab, setActiveTab] = useState("users");

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch(`${API}/users`)
            .then((res) => res.json())
            .then((data) => setUsers(data))
            .catch(() => setError("Ошибка загрузки"))
            .finally(() => setLoading(false));
    }, []);

    function handleUserAdded(newUser) {
        setUsers([newUser, ...users]);
        setActiveTab("users");
    }

    return (
        <div className="app">
            <header className="topbar">
                <div className="logo">YC</div>
                <nav className="nav">
                    <button
                        className={activeTab === "users" ? "nav-button active" : "nav-button"}
                        onClick={() => setActiveTab("users")}
                    >
                        Пользователи
                    </button>
                    <button
                        className={activeTab === "add" ? "nav-button active" : "nav-button"}
                        onClick={() => setActiveTab("add")}
                    >
                        Добавить пользователя
                    </button>
                </nav>
            </header>

            <main className="content">
                {activeTab === "users" ? (
                    <UsersList users={users} loading={loading} error={error} />
                ) : (
                    <AddUserForm onUserAdded={handleUserAdded} />
                )}
            </main>
        </div>
    );
}