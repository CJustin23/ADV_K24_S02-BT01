'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

/**
 * Print a single-line error message and exit with code 1.
 * @param {string} message
 */
function fail(message) {
  const singleLine = String(message).replace(/[\r\n]+/g, ' ').trim();
  console.error(singleLine);
  process.exit(1);
}

/**
 * Load todo data from todos.json without creating the file if it does not exist.
 * @returns {{ nextId: number, items: Array<{ id: number, title: string, done: boolean }> }}
 */
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { nextId: 1, items: [] };
  }

  let parsed;
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Không thể đọc dữ liệu từ todos.json.');
  }

  const rawItems = Array.isArray(parsed) ? parsed : parsed && parsed.items;
  if (!Array.isArray(rawItems)) {
    throw new Error('Định dạng dữ liệu trong todos.json không hợp lệ.');
  }

  const items = rawItems.map((item) => {
    if (
      !item ||
      typeof item.id !== 'number' ||
      !Number.isInteger(item.id) ||
      item.id < 1 ||
      typeof item.title !== 'string'
    ) {
      throw new Error('Dữ liệu việc cần làm trong todos.json không hợp lệ.');
    }
    return {
      id: item.id,
      title: item.title,
      done: Boolean(item.done),
    };
  });

  const maxId = items.reduce((max, item) => Math.max(max, item.id), 0);
  const storedNextId =
    !Array.isArray(parsed) &&
    typeof parsed.nextId === 'number' &&
    Number.isInteger(parsed.nextId)
      ? parsed.nextId
      : 1;

  return {
    nextId: Math.max(storedNextId, maxId + 1, 1),
    items,
  };
}

/**
 * Persist todo data to todos.json.
 * @param {{ nextId: number, items: Array<{ id: number, title: string, done: boolean }> }} data
 */
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/**
 * Add a new incomplete todo item.
 * @param {string[]} args
 */
function handleAdd(args) {
  const title = args.join(' ').trim();
  if (!title) {
    fail('Tên việc không được rỗng.');
  }

  const data = loadData();
  const id = data.nextId;
  data.items.push({ id, title, done: false });
  data.nextId = id + 1;
  saveData(data);

  console.log(`Đã thêm #${id}: ${title}`);
}

/**
 * List all todo items ordered by id ascending.
 * @param {string[]} args
 */
function handleList(args) {
  if (args.length > 0) {
    fail('Lệnh list không nhận thêm tham số.');
  }

  const data = loadData();
  if (data.items.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }

  const sorted = [...data.items].sort((a, b) => a.id - b.id);
  for (const item of sorted) {
    const mark = item.done ? 'x' : ' ';
    console.log(`#${item.id} [${mark}] ${item.title}`);
  }
}

/**
 * Parse and validate a positive integer todo ID.
 * @param {string} rawId
 * @returns {number}
 */
function parseTodoId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    fail('Số thứ tự việc không hợp lệ.');
  }

  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    fail('Số thứ tự việc không hợp lệ.');
  }

  return id;
}

/**
 * Mark an existing todo item as done.
 * @param {string[]} args
 */
function handleDone(args) {
  if (args.length !== 1) {
    fail('Vui lòng truyền đúng một số thứ tự việc.');
  }

  const id = parseTodoId(args[0]);

  const data = loadData();
  const item = data.items.find((entry) => entry.id === id);
  if (!item) {
    fail(`Không tìm thấy việc #${id}.`);
  }

  if (!item.done) {
    item.done = true;
    saveData(data);
  }

  console.log(`Đã xong #${item.id}: ${item.title}`);
}

/**
 * Rename an existing todo item.
 * @param {string[]} args
 */
function handleRename(args) {
  if (args.length === 0) {
    fail('Vui lòng truyền số thứ tự việc và tên mới.');
  }

  const id = parseTodoId(args[0]);
  const newTitle = args.slice(1).join(' ').trim();
  if (!newTitle) {
    fail('Tên việc không được rỗng.');
  }

  const data = loadData();
  const item = data.items.find((entry) => entry.id === id);
  if (!item) {
    fail(`Không tìm thấy việc #${id}.`);
  }

  if (item.title !== newTitle) {
    item.title = newTitle;
    saveData(data);
  }

  console.log(`Đã đổi tên #${item.id}: ${item.title}`);
}

const COMMANDS = {
  add: handleAdd,
  list: handleList,
  done: handleDone,
  rename: handleRename,
};

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) {
    fail('Thiếu lệnh. Dùng: add, list, done, hoặc rename.');
  }

  const handler = COMMANDS[command];
  if (!handler) {
    fail(`Lệnh không hợp lệ: ${command}`);
  }

  try {
    handler(rest);
  } catch (err) {
    fail(err && err.message ? err.message : 'Đã xảy ra lỗi.');
  }
}

main();
