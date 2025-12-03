const pool = require('../config/database');

const hotelId = '146de6a0-9d88-44bb-a9c9-661c19162c62'; // Hotel Kediyoor

pool.query('SELECT * FROM hotels WHERE id = ?', [hotelId], (err, hotels) => {
  if (err) {
    console.error('Error:', err);
    pool.end();
    return;
  }
  
  if (hotels.length === 0) {
    console.log('Hotel not found');
    pool.end();
    return;
  }
  
  const hotel = hotels[0];
  
  pool.query('SELECT * FROM rooms WHERE hotelId = ?', [hotelId], (err, rooms) => {
    if (err) {
      console.error('Error:', err);
      pool.end();
      return;
    }
    
    pool.query('SELECT * FROM addon_pricing WHERE hotel_id = ?', [hotelId], (err, addons) => {
      if (err) {
        console.error('Error:', err);
        pool.end();
        return;
      }
      
      const response = {
        status: 'SUCCESS',
        hotel: {
          ...hotel,
          rooms: rooms || [],
          addons: addons || []
        }
      };
      
      console.log('=== API Response Simulation ===');
      console.log('Hotel ID:', hotel.id);
      console.log('Hotel Name:', hotel.name);
      console.log('mapImage:', hotel.mapImage);
      console.log('\nFull Response:');
      console.log(JSON.stringify(response, null, 2));
      
      pool.end();
    });
  });
});
