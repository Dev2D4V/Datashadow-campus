// Fictional placement drives. Public rules: safe to cache and ship to every browser.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DataShadowPolicies = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];

  const DRIVES = [
    { id: 'orbit',   name: 'Orbit Systems',        minCgpa: 8.0, maxBacklogs: 0, branches: ['CSE', 'IT', 'ECE'],            gradYears: [2027],
      openings: [
        {"role": "Backend Developer", "specialty": "API development", "skills": ["Node.js", "JavaScript", "SQL"], "work": "Build placement APIs and model transactional data."},
        {"role": "Full-stack Developer", "specialty": "Web applications", "skills": ["JavaScript", "React", "Node.js"], "work": "Build accessible interfaces and connect them to application services."}
      ] },
    { id: 'nimbus',  name: 'Nimbus Cloudworks',    minCgpa: 7.0, maxBacklogs: 1, branches: ['CSE', 'IT', 'ECE', 'EEE'],     gradYears: [2026, 2027],
      openings: [
        {"role": "Backend Developer", "specialty": "Cloud infrastructure", "skills": ["Java", "AWS", "Docker"], "work": "Build and deploy services for cloud workloads."},
        {"role": "Cloud Engineer", "specialty": "Cloud infrastructure", "skills": ["AWS", "Linux", "Docker"], "work": "Automate deployments and monitor service health."}
      ] },
    { id: 'verdant', name: 'Verdant Energy Tech',  minCgpa: 6.5, maxBacklogs: 2, branches: ['ECE', 'EEE', 'MECH', 'CIVIL'], gradYears: [2027, 2028],
      openings: [
        {"role": "Embedded Engineer", "specialty": "Industrial IoT", "skills": ["C", "MQTT", "Sensors"], "work": "Connect field sensors and interpret energy telemetry."},
        {"role": "Data Analyst", "specialty": "Energy analytics", "skills": ["Python", "SQL", "Power BI"], "work": "Find consumption patterns in meter readings."}
      ] },
    { id: 'quanta',  name: 'Quanta Analytics',     minCgpa: 7.5, maxBacklogs: 0, branches: ['CSE', 'IT'],                   gradYears: [2027, 2028],
      openings: [
        {"role": "Data Analyst", "specialty": "Business intelligence", "skills": ["SQL", "Power BI", "Excel"], "work": "Build dashboards and explain trends in business data."},
        {"role": "ML Engineer", "specialty": "Machine learning", "skills": ["Python", "scikit-learn", "SQL"], "work": "Evaluate predictive models and monitor their outputs."}
      ] }
  ];

  return { BRANCHES, DRIVES };
});
