const STORAGE_KEY = 'todoTasks';

function getTasks() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    return JSON.parse(data); //когда открываем страницу мы должны показать задачи,которые сохранились в браузере. эта функция достаёт их оттуда. если задач нет = возвращает массив пустой
  } else {
    return [];
  }
}
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));//после каждого изменения (добавление удаление редактирование) мы должны сохранить задачи, чтобы они не пропали после перезагрузки
}

//////

let tasks = getTasks();//все задачи в этом массиве любое действие меняет этот массив
let filter = 'all';//ъхранит значение фильтра, чтобы знать какие задачи показывать
let search = '';//хранит текстб который пользователь ввёл в поле поиска

///////

function id() {//генерирует уникальный номер для каждой задачи
  return Date.now() + Math.random().toString(36).slice(2, 6);
}

/////////

function render() {/*показывает задачи на экране берёт задачи из массива tasks, фильтрует их, создаёт HTML код 
                    и вставляет его на страницу .после любого действия вызываем render(),чтобы обновить экран*/
  let list = tasks;//копия, чтоб с оригиналом не работать
  if (filter === 'active') {
    let temp = [];
    for (let i = 0; i < list.length; i++) { // ну тут показываем активные только
      if (!list[i].done) {
        temp.push(list[i]);
      }
    }
    list = temp;
  }
  if (filter === 'done') {
    let temp = [];
    for (let i = 0; i < list.length; i++) { // а тут показываем выполненные только
      if (list[i].done) {
        temp.push(list[i]);
      }
    }
    list = temp;
  }

//////////////

  if (search.trim() !== '') { //если пользователь что то ввёл в поле поиска, мы показываемтолько те задачи, в названии которых есть этот текст
    let temp = [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].title.indexOf(search.trim()) !== -1) {// indexOf возвращает -1, если текст не найден если текст найден = добавляем задачу в результат
        temp.push(list[i]);
      }
    }
    list = temp;
  }

///////////////
//j,yjd обновление счетчиков↓
  let total = tasks.length;//общее количество задач

  let done = 0;//выполненные считаем↓↓
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].done) {
      done++;
    }
  }
// активные = все минус(-) выполненные (сразу вставляем на страницу). а тут вроде кстати защита от инъекций(?) 
  document.getElementById('totalCount').textContent = total;
  document.getElementById('doneCount').textContent = done;
  document.getElementById('activeCount').textContent = total - done;

//////////////

//хтмл для каждой задачи
  let html = '';
  for (let i = 0; i < list.length; i++) {
    let task = list[i];
    let c = task.done ? 'done' : '';// класс для стилей
    let ch = task.done ? 'checked' : '';// класс для чекбокса
    // собираем html для одной задачи↓↓↓
    //когда пользователь нажимает "Удл" или "Ред", мы должны понять, какую именно задачу он хочет удалить/отредактировать
    //+ еще можно через id но там получается много id и еще черз классы но неудобно
    html += '<li class="task-item ' + c + '" data-id="' + task.id + '">';
    html += '<input type="checkbox" ' + ch + '>';
    html += '<span class="task-title">' + task.title + '</span>';
    html += '<input type="text" class="edit-input" value="' + task.title + '">';
    html += '<button class="edit-btn" style="margin-left:10px;">Ред</button>';
    html += '<button class="delete-btn" style="margin-left:5px;">Удл</button>';
    html += '</li>';
  }

  ///////////////

  // показываем залдачи или нет задач↓
  if (list.length === 0) {
    //если задач нет то показываем сообщение
    document.getElementById('taskList').innerHTML = '';
    document.getElementById('emptyMsg').style.display = 'block';
    //иначе показываем их
  } else {
    document.getElementById('taskList').innerHTML = html;
    document.getElementById('emptyMsg').style.display = 'none';
  }

  ////////

  //обработчик на задачи↓
  let items = document.querySelectorAll('.task-item');
  for (let i = 0; i < items.length; i++) {
    let item = items[i];
    let id = item.dataset.id;//получаем id задачи из data id
    //для чекбокса обработчик↓↓
    //когда пользователь отмечает/снимает галочку↓
    let cb = item.querySelector('input[type="checkbox"]');
    cb.onchange = function() {
      let task = null;// ищем задачу в массиве по id
      for (let j = 0; j < tasks.length; j++) {
        if (tasks[j].id === id) {
          task = tasks[j];
          break;
        }
      }
      if (task) {
        task.done = this.checked;// меняем статус
        saveTasks();// сохраняем
        render();// обновляем экран
      }

    };
//обработчик для удаления (чтобы задауч удалить)
    let del = item.querySelector('.delete-btn');
    del.onclick = function() {
      let newTasks = [];//создаём новый массив без удаляемой задачи
      for (let j = 0; j < tasks.length; j++) {
        if (tasks[j].id !== id) {
          newTasks.push(tasks[j]);
        }
      }
      tasks = newTasks;
      saveTasks();//сохр.
      render();//обновление экрана
    };
//для редактирования
//когда пользователь нажимает "Ред" - показываем поле
    let edit = item.querySelector('.edit-btn');
    edit.onclick = function() {
      item.classList.add('editing');//показываем
      item.querySelector('.edit-input').focus();//фокус на поле
    };
//обработчик для поля редактирования
    let inp = item.querySelector('.edit-input');
    // ↓обработчик нажатия клавиш
    inp.onkeydown = function(e) {
      if (e.key === 'Enter') {//нажали enter = сохраняем
        let val = inp.value.trim();
        if (val === '') {
          alert('Пусто!');
          return;
        }
        let task = null;//ищем задачу и обновляем название её
        for (let j = 0; j < tasks.length; j++) {
          if (tasks[j].id === id) {
            task = tasks[j];
            break;
          }
        }
        if (task) {
          task.title = val;
          saveTasks();
          item.classList.remove('editing');//скрываем поле
          render();
        }
      }
      if (e.key === 'Escape') {// нажали Escape = отменили
        item.classList.remove('editing');
      }
    };
    //обработчик потери фокуса (нажали вне поля)(ну чтобы когда нажал случайно изменения сохранились)
    inp.onblur = function() {
      if (item.classList.contains('editing')) {
        let val = inp.value.trim();
        if (val === '') {
          alert('Пусто!');
          return;
        }
        let task = null;
        for (let j = 0; j < tasks.length; j++) {
          if (tasks[j].id === id) {
            task = tasks[j];
            break;
          }
        }
        if (task) {
          task.title = val;
          saveTasks();
          item.classList.remove('editing');
          render();
        }
      }
    };
  }
}

///////

//Добавляем задачу
function addTask(title) { //когда пользователь вводит текст и нажимает "добавить"
//проверяет, создаёт задачу, сохраняет, обновляет
  if (title.trim() === '') {//if пустое название
    alert('Пусто!');
    return false;
  }
  tasks.push({//создаём новую задачу
    id: id(),
    title: title.trim(),
    done: false//новая задача всегда невыполненная
  });
  saveTasks();//сохр а снизу обновление экрана
  render();
  return true;//задача добавлена
}


//////////
//обработчик события(которые с пользователем)

//когда нажимают "Добавить" или Enter
document.getElementById('addForm').onsubmit = function(e) {
  e.preventDefault();//не даём странице перезагрузиться
  let input = document.getElementById('taskInput');
  if (addTask(input.value)) {
    input.value = ''; //очищаем поле
  }
};
//поле поиска
//когда пользователь вводит текст - фильтруем задачи
document.getElementById('searchInput').oninput = function() {
  search = this.value;
  render();
};
//кнопка фильтров
//когда нажимают "Все", "Активные" или "Выполненные"
let btns = document.querySelectorAll('.filter-btn');
for (let i = 0; i < btns.length; i++) {
    btns[i].onclick = function() {
        //убираем класс 'active'(активный класс) у всех кнопок
        for (let j = 0; j < btns.length; j++) {
            btns[j].classList.remove('active');
        }
        //добавляем класс 'active' текущей кнопке(делаем текущую активной)
        this.classList.add('active');
        //сохр выбранный фильтр
        filter = this.dataset.filter;
        //обновляем
        render();
    };
}

render();