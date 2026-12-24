module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      name: 'Muhammad Saim',
      role: 'Software engineering, applied AI and robotics',
      university: 'The University of Lahore (UOL)',
      degree: 'BS in Robotics and Artificial Intelligence',
      cgpa: '3.87 / 4.00',
      honors: ['100% Merit Scholarship', "Dean's Honor List"],
      location: 'Lahore, Pakistan',
      email: 'saimsandhu132@gmail.com',
      github: 'https://github.com/70177756-creator',
      customDomain: process.env.CUSTOM_DOMAIN || ''
    })
  );
};
