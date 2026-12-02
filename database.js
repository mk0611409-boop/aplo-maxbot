const Database = require('better-sqlite3');
const db = new Database('alpo_rpg.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, 
    name TEXT, 
    money INTEGER DEFAULT 200, 
    bank INTEGER DEFAULT 0
  );
`);

module.exports = {
    getUser: (id, name) => {
        let user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
        if (!user) {
            db.prepare('INSERT INTO users (id, name) VALUES (?, ?)').run(id, name || 'مستخدم');
            user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
        }
        return user;
    },
    addMoney: (id, amount) => {
        db.prepare('UPDATE users SET money = money + ? WHERE id = ?').run(amount, id);
    },
    removeMoney: (id, amount) => {
        db.prepare('UPDATE users SET money = money - ? WHERE id = ?').run(amount, id);
    },
    transferMoney: (fromId, toId, amount) => {
        const fromUser = db.prepare('SELECT money FROM users WHERE id = ?').get(fromId);
        if (fromUser && fromUser.money >= amount) {
            db.prepare('UPDATE users SET money = money - ? WHERE id = ?').run(amount, fromId);
            db.prepare('UPDATE users SET money = money + ? WHERE id = ?').run(amount, toId);
            return { success: true };
        }
        return { success: false, msg: 'فلوسك مش كفاية!' };
    }
};
