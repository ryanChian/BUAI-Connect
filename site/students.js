// Invented sample students. Years: 0 freshman, 1 sophomore, 2 junior, 3 senior.
// id | name | year | industries | roles | path | wants from a big (freshmen and sophomores) | can help a little with (everyone but freshmen) | chats this month | 1 = has filled in a profile at the start
(function (root) {
  const rows = `theo|Theo Alvarez|0|Tech,Gaming,Startups|Founder,Product,Product design|Minor,Hackathons|Recruiting help,A friend in BUAI||0|1
priya|Priya Raman|0|Consulting,Healthcare|Data science|Research|Class advice,Regular check-ins||0|1
jonah|Jonah Weiss|0|Finance,Accounting|Data science,Investment banking|PDP,Case competitions|Recruiting help,Regular check-ins,Interview practice||0|1
lena|Lena Okafor|0|Entertainment,Media|Marketing|Study abroad,Clubs|A friend in BUAI,Class advice,Club advice||1|1
kai|Kai Nakamura|0|Tech,Artificial intelligence|Data science,Software,Machine learning|Research,Hackathons|Class advice,A friend in BUAI,A study partner||0|0
sofia|Sofia Marino|0|Consulting,Media|Marketing,Strategy|Study abroad,Volunteering|Recruiting help,Class advice||2|1
omar|Omar Haddad|0|Finance,Startups,Real estate|Founder,Investing|Minor,Campus job|Recruiting help,A friend in BUAI||0|1
grace|Grace Lin|0|Healthcare,Biotech|Data science,Data analytics|Research,Volunteering|Class advice,A friend in BUAI,A study partner||0|0
eli|Eli Brooks|0|Entertainment,Sports|Marketing,Product|Minor,Athletics|A friend in BUAI,Regular check-ins,Help settling in at USC||0|1
ana|Ana Petrova|0|Tech,Energy|Product,Operations|Study abroad,Clubs|Regular check-ins,Recruiting help,Help settling in at USC||1|1
dev|Dev Kapoor|1|Tech|Data science,Software|PDP|Class advice,Recruiting help|Class advice,Regular check-ins,A study partner|1|1
isla|Isla Morgan|1|Consulting,Media|Marketing,Human resources|Study abroad,Greek life|Regular check-ins,Class advice,Club advice|Help settling in at USC,Club advice,A friend in BUAI|0|1
marcus|Marcus Hill|1|Finance,Entertainment,Sports|Product,Investment banking|PDP,Case competitions|Recruiting help,Regular check-ins,Interview practice|Interview practice,Resume feedback|2|0
yuna|Yuna Park|1|Entertainment,Retail|Marketing,Product design|Study abroad,Clubs|A friend in BUAI,Class advice,Club advice|Club advice,A friend in BUAI,Help settling in at USC|1|1
rafa|Rafa Torres|1|Finance,Tech,Startups|Founder,Investing|Minor,Internship|Recruiting help,A friend in BUAI,Resume feedback|Recruiting help,A friend in BUAI|0|1
nora|Nora Fischer|1|Healthcare,Biotech|Data science,Data analytics|Research,Double major|Class advice,A friend in BUAI,A study partner|Class advice,A study partner|0|1
sam|Sam Whitaker|1|Consulting|Product|Minor|Class advice,Regular check-ins|Class advice,Regular check-ins,Help settling in at USC|0|0
zara|Zara Siddiqui|2|Consulting,Healthcare|Marketing,Strategy|PDP,Internship||Recruiting help,Class advice,Resume feedback|4|1
leo|Leo Costa|2|Tech,Gaming,Startups|Founder,Product|Minor,Hackathons||Recruiting help,A friend in BUAI|1|1
hana|Hana Suzuki|2|Entertainment,Tech,Artificial intelligence|Data science,Software,Machine learning|Research||A friend in BUAI,Class advice,A study partner|1|1
ben|Ben Adeyemi|2|Finance,Accounting|Data science,Investment banking|PDP,Internship||Recruiting help,Regular check-ins,Interview practice|4|1
chloe|Chloe Martin|2|Tech,Retail|Product,Marketing,Project management|Study abroad,Greek life||Recruiting help,A friend in BUAI,Resume feedback|1|0
arjun|Arjun Mehta|2|Healthcare,Consulting|Data science|PDP,Research,Clubs||Class advice,Regular check-ins|0|1
tessa|Tessa Nguyen|2|Entertainment,Media|Marketing,Sales|Study abroad,Volunteering||A friend in BUAI,Regular check-ins,Help settling in at USC|0|1
will|Will Donovan|3|Finance,Consulting,Aerospace|Data science,Strategy|PDP,Case competitions||Recruiting help,Class advice,Interview practice|2|1
aisha|Aisha Bello|3|Tech,Startups|Product,Founder,Operations|Minor,Internship||Recruiting help,A friend in BUAI,Resume feedback|2|1
diego|Diego Ramos|3|Entertainment,Media|Marketing,Product,Sales|Study abroad,Athletics||A friend in BUAI,Regular check-ins,Club advice|0|0
mei|Mei Zhang|3|Healthcare,Tech,Biotech|Data science,Software,Machine learning|PDP,Research,Double major||Class advice,Recruiting help|1|1
jack|Jack Sullivan|3|Tech,Aerospace,Startups|Marketing,Founder,Cybersecurity|Minor,Campus job||A friend in BUAI,Recruiting help|0|1
riley|Riley Stone|0|Tech,Aerospace|Cybersecurity,Software|Clubs,Hackathons|Recruiting help,Help settling in at USC||0|0
nico|Nico Bianchi|1|Tech,Startups|Founder,Marketing|Minor,Internship|A friend in BUAI,Recruiting help|A friend in BUAI,Club advice|1|0
jade|Jade Williams|2|Healthcare,Biotech|Data science,Data analytics|Research,Double major||Class advice,A study partner,Resume feedback|1|0`;
  const cut = s => s ? s.split(',') : [];
  const list = rows.split('\n').map(r => {
    const [id, name, year, ind, role, path, want, help, chats, early] = r.split('|');
    return { id, name, year: +year, ind: cut(ind), role: cut(role), path: cut(path), want: cut(want), help: cut(help), chats: +chats, early: early === '1' };
  });
  if (typeof module !== 'undefined') module.exports = { list }; else root.STUDENTS = list;
})(this);
