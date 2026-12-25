// All editorial content is kept outside the layout and interaction logic.
export const campaign = {
  identity: 'Юридическая помощь людям с долгами',
  location: 'Работаем с гражданами РФ',
  offer: { prefix: 'Новогодняя скидка до', amount: '50 000 рублей', suffix: 'на списание долгов' },
  headline: { prefix: 'Банкротство по цене', accent: '2023 года', suffix: 'с полным юридическим сопровождением!' },
  lead: 'Пройдите тест ниже и узнайте сумму вашей индивидуальной скидки.',
  // The source resets at Moscow midnight every day. This is a demo, not a real deadline.
  countdown: { utcOffsetHours: 3, label: 'До конца акции' },
  metrics: [
    { value: '4 700+', label: 'дел в нашей практике' },
    { value: '0', label: 'проигранных процессов' },
    { value: 'С 2016 года', label: 'помогаем людям с долгами' },
  ],
  steps: [
    { icon: '✓', title: 'Пройдите тест', text: 'Ответьте на 4 вопроса о вашей ситуации.' },
    { icon: '✎', title: 'Оставьте контакты', text: 'Введите свои данные и выберите удобный способ связи.' },
    { icon: '₽', title: 'Получите расчёт', text: 'Специалист свяжется с вами и рассчитает стоимость с учётом новогодней скидки.' },
  ],
} as const;
