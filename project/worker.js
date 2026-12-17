/**
 * Веб-воркер для фоновых вычислений.
 * Вычисляет сумму простых чисел от 2 до N и возвращает результат
 * в основной поток. Не блокирует UI.
 */

/**
 * Решето Эратосфена: находит все простые числа до n.
 * @param {number} n — верхняя граница (включительно)
 * @returns {Uint8Array} массив-флаг: 1 — простое, 0 — составное
 */
function sieveOfEratosthenes(n) {
  const isPrime = new Uint8Array(n + 1);
  isPrime.fill(1, 2); // 0 и 1 не простые

  const limit = Math.floor(Math.sqrt(n));
  for (let i = 2; i <= limit; i++) {
    if (isPrime[i]) {
      // Начинаем с i*i и шагаем с шагом i
      for (let j = i * i; j <= n; j += i) {
        isPrime[j] = 0;
      }
    }
  }
  return isPrime;
}

// Обработка сообщений от основного потока
self.onmessage = function (event) {
  const data = event.data || {};

  try {
    if (data.type === 'computePrimesSum') {
      const n = data.n;

      // Валидация входных данных
      if (typeof n !== 'number' || !Number.isFinite(n) || n < 1) {
        self.postMessage({
          type: 'error',
          payload: { message: 'Некорректное значение N' }
        });
        return;
      }

      const startTime = performance.now();

      // Тяжёлое вычисление
      const isPrime = sieveOfEratosthenes(n);

      let sum = 0;
      let count = 0;
      for (let i = 2; i <= n; i++) {
        if (isPrime[i]) {
          sum += i;
          count++;
        }

        // Периодически отправляем прогресс (каждые ~10% шагов)
        if (i % Math.max(1, Math.floor(n / 10)) === 0) {
          const percent = Math.floor((i / n) * 100);
          self.postMessage({
            type: 'progress',
            payload: { percent }
          });
        }
      }

      const endTime = performance.now();

      // Отправляем итоговый результат
      self.postMessage({
        type: 'result',
        payload: {
          sum,
          count,
          time: Math.round(endTime - startTime)
        }
      });
    } else {
      self.postMessage({
        type: 'error',
        payload: { message: `Неизвестный тип задачи: ${data.type}` }
      });
    }
  } catch (err) {
    self.postMessage({
      type: 'error',
      payload: { message: `Ошибка в воркере: ${err.message}` }
    });
  }
};