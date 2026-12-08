'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

/**
 * Print a single-line error reason to stderr and exit with code 1.
 * @param {string} message
 */
function fail(message) {
  const singleLine = String(message).replace(/[\r\n]+/g, ' ').trim();
  console.error(singleLine);
  process.exit(1);
}

/**
 * Create an empty todo store.
 * @returns {{ nextId: number, todos: Array<{ id: number, title: string, done: boolean, due?: string }> }}
 */
function createEmptyStore() {
  return { nextId: 1, todos: [] };
}

/**
 * Check whether a value is a valid YYYY-MM-DD calendar date string.
 * @param {unknown} value
 * @returns {value is string}
 */
function isValidDueDate(value) {
  if (typeof value !== 'string') {
    return false;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const dt = new Date(0);
  dt.setUTCFullYear(year, month - 1, day);
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Validate parsed store object from disk.
 * @param {unknown} raw
 * @returns {{ nextId: number, todos: Array<{ id: number, title: string, done: boolean, due?: string }> }}
 */
function validateStore(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Dữ liệu trong todos.json không hợp lệ.');
  }

  const { nextId, todos } = raw;
  if (!Array.isArray(todos)) {
    throw new Error('Danh sách việc trong todos.json không hợp lệ.');
  }
  if (!Number.isSafeInteger(nextId) || nextId < 1) {
    throw new Error('Giá trị nextId trong todos.json không hợp lệ.');
  }

  let maxId = 0;
  for (const item of todos) {
    if (
      !item ||
      typeof item !== 'object' ||
      !Number.isSafeInteger(item.id) ||
      item.id < 1 ||
      typeof item.title !== 'string' ||
      item.title.trim() === '' ||
      typeof item.done !== 'boolean' ||
      (item.due !== undefined && !isValidDueDate(item.due))
    ) {
      throw new Error('Mục việc trong todos.json không hợp lệ.');
    }
    if (item.id > maxId) {
      maxId = item.id;
    }
  }

  return {
    nextId: Math.max(nextId, maxId + 1),
    todos,
  };
}

/**
 * Load store from todos.json located next to todo.js.
 * @returns {{ nextId: number, todos: Array<{ id: number, title: string, done: boolean, due?: string }> }}
 */
function loadStore() {
  let content;
  try {
    content = fs.readFileSync(DATA_FILE, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return createEmptyStore();
    }
    fail(`Không thể đọc tệp dữ liệu: ${err.message}`);
  }

  try {
    const parsed = JSON.parse(content);
    return validateStore(parsed);
  } catch (err) {
    fail(`Tệp todos.json bị lỗi: ${err.message}`);
  }
}

/**
 * Persist store to todos.json located next to todo.js.
 * @param {{ nextId: number, todos: Array<{ id: number, title: string, done: boolean, due?: string }> }} store
 */
function saveStore(store) {
  try {
    fs.writeFileSync(DATA_FILE, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
  } catch (err) {
    fail(`Không thể ghi tệp dữ liệu: ${err.message}`);
  }
}

/**
 * Parse a positive integer task ID from a CLI argument.
 * @param {string} raw
 * @returns {number}
 */
function parseTaskId(raw) {
  if (!/^\d+$/.test(raw)) {
    fail(`Số việc không hợp lệ: ${raw}`);
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) {
    fail(`Số việc không hợp lệ: ${raw}`);
  }
  return id;
}

/**
 * Parse and validate a non-empty task title from a CLI argument.
 * @param {string} raw
 * @returns {string}
 */
function parseTitle(raw) {
  const title = raw.trim();
  if (!title) {
    fail('Tên việc không được rỗng.');
  }
  return title;
}

/**
 * Parse and validate a YYYY-MM-DD due date from a CLI argument.
 * @param {string} raw
 * @returns {string}
 */
function parseDueDate(raw) {
  if (!isValidDueDate(raw)) {
    fail(`Ngày hạn không hợp lệ: ${raw}. Định dạng đúng: YYYY-MM-DD.`);
  }
  return raw;
}

/**
 * Parse arguments for `add "<tên việc>" [--due YYYY-MM-DD]`.
 * @param {string[]} args
 * @returns {{ title: string, due?: string }}
 */
function parseAddArgs(args) {
  let rawTitle;
  let due;
  let hasDue = false;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--due') {
      if (hasDue) {
        fail('Chỉ được đặt một --due cho mỗi việc.');
      }
      if (i + 1 >= args.length) {
        fail('Thiếu ngày hạn sau --due.');
      }
      i += 1;
      due = parseDueDate(args[i]);
      hasDue = true;
      continue;
    }

    if (arg.startsWith('--')) {
      fail(`Tham số không hợp lệ: ${arg}`);
    }

    if (rawTitle !== undefined) {
      fail('Lệnh add chỉ nhận đúng 1 tên việc.');
    }
    rawTitle = arg;
  }

  if (rawTitle === undefined) {
    fail('Thiếu tên việc.');
  }

  return {
    title: parseTitle(rawTitle),
    due,
  };
}

/**
 * Handle the `add "<tên việc>" [--due YYYY-MM-DD]` command.
 * @param {string[]} args
 */
function handleAdd(args) {
  const { title, due } = parseAddArgs(args);

  const store = loadStore();
  const todo = {
    id: store.nextId,
    title,
    done: false,
    ...(due !== undefined ? { due } : {}),
  };
  store.todos.push(todo);
  store.nextId += 1;
  saveStore(store);

  console.log(`Đã thêm #${todo.id}: ${todo.title}`);
}

/**
 * Handle the `list` command.
 * @param {string[]} args
 */
function handleList(args) {
  if (args.length > 0) {
    fail('Lệnh list không nhận thêm tham số.');
  }

  const store = loadStore();
  if (store.todos.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }

  const sorted = [...store.todos].sort((a, b) => a.id - b.id);
  for (const todo of sorted) {
    const mark = todo.done ? 'x' : ' ';
    const dueSuffix = todo.due !== undefined ? ` (hạn ${todo.due})` : '';
    console.log(`#${todo.id} [${mark}] ${todo.title}${dueSuffix}`);
  }
}

/**
 * Handle the `done <số>` command (idempotent for already completed tasks).
 * @param {string[]} args
 */
function handleDone(args) {
  if (args.length === 0) {
    fail('Thiếu số việc cần đánh dấu xong.');
  }
  if (args.length > 1) {
    fail('Lệnh done chỉ nhận đúng 1 số việc.');
  }

  const id = parseTaskId(args[0]);
  const store = loadStore();
  const todo = store.todos.find((item) => item.id === id);
  if (!todo) {
    fail(`Không tìm thấy việc #${id}.`);
  }

  if (!todo.done) {
    todo.done = true;
    saveStore(store);
  }

  console.log(`Đã xong #${todo.id}: ${todo.title}`);
}

/**
 * Handle the `rename <số> "<tên mới>"` command.
 * @param {string[]} args
 */
function handleRename(args) {
  if (args.length === 0) {
    fail('Thiếu số việc và tên mới.');
  }
  if (args.length === 1) {
    fail('Thiếu tên việc mới.');
  }
  if (args.length > 2) {
    fail('Lệnh rename chỉ nhận đúng số việc và 1 tên mới.');
  }

  const id = parseTaskId(args[0]);
  const newTitle = parseTitle(args[1]);
  const store = loadStore();
  const todo = store.todos.find((item) => item.id === id);
  if (!todo) {
    fail(`Không tìm thấy việc #${id}.`);
  }

  if (todo.title !== newTitle) {
    todo.title = newTitle;
    saveStore(store);
  }

  console.log(`Đã đổi tên #${todo.id}: ${todo.title}`);
}

/**
 * Handle the `delete <số>` command.
 * @param {string[]} args
 */
function handleDelete(args) {
  if (args.length === 0) {
    fail('Thiếu số việc cần xóa.');
  }
  if (args.length > 1) {
    fail('Lệnh delete chỉ nhận đúng 1 số việc.');
  }

  const id = parseTaskId(args[0]);
  const store = loadStore();
  const index = store.todos.findIndex((item) => item.id === id);
  if (index === -1) {
    fail(`Không tìm thấy việc #${id}.`);
  }

  const [deleted] = store.todos.splice(index, 1);
  saveStore(store);

  console.log(`Đã xóa #${deleted.id}: ${deleted.title}`);
}

/**
 * CLI entry point.
 */
function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command) {
    fail('Thiếu lệnh. Hãy dùng: add, list, done, rename hoặc delete.');
  }

  switch (command) {
    case 'add':
      handleAdd(args);
      break;
    case 'list':
      handleList(args);
      break;
    case 'done':
      handleDone(args);
      break;
    case 'rename':
      handleRename(args);
      break;
    case 'delete':
      handleDelete(args);
      break;
    default:
      fail(`Lệnh không hợp lệ: ${command}. Hãy dùng: add, list, done, rename hoặc delete.`);
  }
}

main();
