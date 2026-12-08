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
 * Validate a due date string in strict YYYY-MM-DD format.
 * @param {string} value
 * @returns {boolean}
 */
function isValidDueDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Load todo data from todos.json without creating the file if it does not exist.
 * @returns {{ nextId: number, items: Array<{ id: number, title: string, done: boolean, due?: string }> }}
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
    if (
      item.due !== undefined &&
      item.due !== null &&
      !isValidDueDate(item.due)
    ) {
      throw new Error('Dữ liệu việc cần làm trong todos.json không hợp lệ.');
    }
    const normalized = {
      id: item.id,
      title: item.title,
      done: Boolean(item.done),
    };
    if (typeof item.due === 'string') {
      normalized.due = item.due;
    }
    return normalized;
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
 * @param {{ nextId: number, items: Array<{ id: number, title: string, done: boolean, due?: string }> }} data
 */
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/**
 * Parse title and optional --due date from `add` arguments.
 * @param {string[]} args
 * @returns {{ title: string, due: string | null }}
 */
function parseAddArgs(args) {
  const titleParts = [];
  let due = null;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (arg === '--due' || arg.startsWith('--due=')) {
      if (due !== null) {
        fail('Chỉ được truyền một hạn (--due).');
      }
      let candidate;
      if (arg === '--due') {
        if (i + 1 >= args.length) {
          fail('Thiếu ngày hạn sau --due.');
        }
        i += 1;
        candidate = args[i];
      } else {
        candidate = arg.slice('--due='.length);
      }
      if (!isValidDueDate(candidate)) {
        fail('Ngày hạn không hợp lệ. Dùng định dạng YYYY-MM-DD.');
      }
      due = candidate;
      continue;
    }

    titleParts.push(arg);
  }

  const title = titleParts.join(' ').trim();
  if (!title) {
    fail('Tên việc không được rỗng.');
  }

  return { title, due };
}

/**
 * Add a new incomplete todo item.
 * @param {string[]} args
 */
function handleAdd(args) {
  const { title, due } = parseAddArgs(args);

  const data = loadData();
  const id = data.nextId;
  const item = { id, title, done: false };
  if (due !== null) {
    item.due = due;
  }
  data.items.push(item);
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
    const dueSuffix = item.due ? ` (hạn ${item.due})` : '';
    console.log(`#${item.id} [${mark}] ${item.title}${dueSuffix}`);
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

/**
 * Delete an existing todo item by id without reusing its id.
 * @param {string[]} args
 */
function handleDelete(args) {
  if (args.length !== 1) {
    fail('Vui lòng truyền đúng một số thứ tự việc.');
  }

  const id = parseTodoId(args[0]);

  const data = loadData();
  const index = data.items.findIndex((entry) => entry.id === id);
  if (index === -1) {
    fail(`Không tìm thấy việc #${id}.`);
  }

  const [removed] = data.items.splice(index, 1);
  saveData(data);

  console.log(`Đã xóa #${removed.id}: ${removed.title}`);
}

const COMMANDS = {
  add: handleAdd,
  list: handleList,
  done: handleDone,
  rename: handleRename,
  delete: handleDelete,
};

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) {
    fail('Thiếu lệnh. Dùng: add, list, done, rename, hoặc delete.');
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
