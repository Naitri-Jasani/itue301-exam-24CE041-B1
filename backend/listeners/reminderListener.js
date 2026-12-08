const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    const formattedDate =
      date instanceof Date ? date.toISOString().split('T')[0] : String(date).split('T')[0];

    console.log(
      `[REMINDER] start ${new Date().toISOString()} - Sending SMS reminder for ${appointmentNo} (${doctorName}, ${formattedDate} at ${timeSlot})`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done ${new Date().toISOString()} - SMS reminder delivered for ${appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error ${new Date().toISOString()} - ${err.message}`);
  }
});
