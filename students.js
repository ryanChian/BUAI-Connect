// Invented sample students. Years: 0 freshman, 1 sophomore, 2 junior, 3 senior.
// id | name | year | industries | roles | path | wants | chats this month | 1 = has filled in a profile at the start
(function (root) {
  const rows = `maya|Maya Chen|1|Tech|Product,Founder|Minor|Recruiting help,A friend in BUAI|0|0
theo|Theo Alvarez|0|Tech|Founder,Product|Minor|Recruiting help,A friend in BUAI|0|1
priya|Priya Raman|0|Consulting,Healthcare|Data science|Research|Class advice,Regular check-ins|0|1
jonah|Jonah Weiss|0|Finance|Data science|PDP|Recruiting help,Regular check-ins|0|1
lena|Lena Okafor|0|Entertainment|Marketing|Study abroad|A friend in BUAI,Class advice|1|1
kai|Kai Nakamura|0|Tech|Data science,Software|Research|Class advice,A friend in BUAI|0|0
sofia|Sofia Marino|0|Consulting,Social impact|Marketing|Study abroad|Recruiting help,Class advice|2|1
omar|Omar Haddad|0|Finance,Tech|Founder|Minor|Recruiting help,A friend in BUAI|0|1
grace|Grace Lin|0|Healthcare|Data science|Research|Class advice,A friend in BUAI|0|0
eli|Eli Brooks|0|Entertainment|Marketing,Product|Minor|A friend in BUAI,Regular check-ins|0|1
ana|Ana Petrova|0|Social impact,Tech|Product|Study abroad|Regular check-ins,Recruiting help|1|1
dev|Dev Kapoor|1|Tech|Data science,Software|PDP|Class advice,Recruiting help|1|1
isla|Isla Morgan|1|Social impact,Consulting|Marketing|Study abroad|Regular check-ins,Class advice|0|1
marcus|Marcus Hill|1|Finance,Entertainment|Product|PDP|Recruiting help,Regular check-ins|2|0
yuna|Yuna Park|1|Entertainment|Marketing|Study abroad|A friend in BUAI,Class advice|1|1
rafa|Rafa Torres|1|Finance,Tech|Founder|Minor|Recruiting help,A friend in BUAI|0|1
nora|Nora Fischer|1|Healthcare|Data science|Research|Class advice,A friend in BUAI|0|1
sam|Sam Whitaker|1|Consulting|Product|Minor|Class advice,Regular check-ins|0|0
zara|Zara Siddiqui|2|Consulting,Social impact|Marketing|PDP|Recruiting help,Class advice|4|1
leo|Leo Costa|2|Tech|Founder,Product|Minor|Recruiting help,A friend in BUAI|1|1
hana|Hana Suzuki|2|Entertainment,Tech|Data science,Software|Research|A friend in BUAI,Class advice|1|1
ben|Ben Adeyemi|2|Finance|Data science|PDP|Recruiting help,Regular check-ins|4|1
chloe|Chloe Martin|2|Tech|Product,Marketing|Study abroad|Recruiting help,A friend in BUAI|1|0
arjun|Arjun Mehta|2|Healthcare,Consulting|Data science|PDP,Research|Class advice,Regular check-ins|0|1
tessa|Tessa Nguyen|2|Social impact,Entertainment|Marketing|Study abroad|A friend in BUAI,Regular check-ins|0|1
will|Will Donovan|3|Finance,Consulting|Data science|PDP|Recruiting help,Class advice|2|1
aisha|Aisha Bello|3|Tech|Product,Founder|Minor|Recruiting help,A friend in BUAI|2|1
diego|Diego Ramos|3|Entertainment|Marketing,Product|Study abroad|A friend in BUAI,Regular check-ins|0|0
mei|Mei Zhang|3|Healthcare,Tech|Data science,Software|PDP,Research|Class advice,Recruiting help|1|1
jack|Jack Sullivan|3|Tech,Social impact|Marketing,Founder|Minor|A friend in BUAI,Recruiting help|0|1`;
  const cut = s => s ? s.split(',') : [];
  const list = rows.split('\n').map(r => {
    const [id, name, year, ind, role, path, want, chats, early] = r.split('|');
    return { id, name, year: +year, ind: cut(ind), role: cut(role), path: cut(path), want: cut(want), chats: +chats, early: early === '1' };
  });
  const missing = [['riley', 'Riley Stone', 0], ['nico', 'Nico Bianchi', 1], ['jade', 'Jade Williams', 2]]
    .map(([id, name, year]) => ({ id, name, year, ind: [], role: [], path: [], want: [], chats: 0 }));
  if (typeof module !== 'undefined') module.exports = { list, missing }; else { root.STUDENTS = list; root.MISSING = missing; }
})(this);
