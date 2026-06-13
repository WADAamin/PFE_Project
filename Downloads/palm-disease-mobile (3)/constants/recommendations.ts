export interface Recommendation {
  disease: string;
  symptoms: string;
  treatment: string;
  prevention: string;
}

export const RECOMMENDATIONS: Record<string, Recommendation> = {
  'Potassium Deficiency': {
    disease: 'Carence en Potassium (K)',
    symptoms: 'Taches orangées ou bronze sur les vieilles feuilles, progressant vers une nécrose des bords.',
    treatment: 'Appliquer un engrais spécifique (8-2-12+4Mg) tous les 3 mois. Privilégier les formes à libération lente.',
    prevention: 'Éviter les engrais riches en azote sans potassium.'
  },
  'Manganese Deficiency': {
    disease: 'Carence en Manganèse (Mn) - Frizzle Top',
    symptoms: 'Nouvelles feuilles petites, jaunâtres et avec une apparence brûlée ou frisée.',
    treatment: 'Application au sol de sulfate de manganèse (MnSO4) (250g à 2kg selon la taille). Pulvérisations foliaires de chélates de Mn pour correction rapide.',
    prevention: 'Gérer le pH du sol (éviter pH > 7).'
  },
  'Magnesium Deficiency': {
    disease: 'Carence en Magnésium (Mg)',
    symptoms: 'Chlorose jaune vif sur les bords des folioles des feuilles âgées, nervure centrale restant verte.',
    treatment: 'Application de sulfate de magnésium (Kieserite ou Sel d\'Epsom) au sol.',
    prevention: 'Maintenir l\'équilibre K/Mg, utiliser des engrais avec ~4% de Mg.'
  },
  'Black Scorch': {
    disease: 'Black Scorch (Thielaviopsis punctulata)',
    symptoms: 'Brûlures noires sur les feuilles, tronc et inflorescences (apparence carbonisée).',
    treatment: 'Élimination et incinération des parties infectées. Fongicides à base de bénomyl ou carbendazime. Bouillie bordelaise.',
    prevention: 'Éviter les blessures mécaniques, assurer un bon drainage.'
  },
  'Leaf Spots': {
    disease: 'Taches Foliaires (Leaf Spots)',
    symptoms: 'Taches brunes, noires ou grises entourées d\'un halo jaune sur les folioles.',
    treatment: 'Élagage des feuilles affectées. Pulvérisations de fongicides (Mancozèbe ou cuivre).',
    prevention: 'Réduire l\'humidité sur le feuillage, privilégier l\'irrigation au pied.'
  },
  'Fusarium Wilt': {
    disease: 'Flétrissement Fusarien / Bayoud',
    symptoms: 'Blanchiment progressif des folioles d\'un côté de la nervure, suivi d\'un dessèchement complet.',
    treatment: 'Pas de traitement curatif. Arracher et brûler les arbres infectés, désinfecter le sol.',
    prevention: 'Quarantaine stricte, utiliser des variétés résistantes (\'Sair\', \'Iklane\').'
  },
  'Rachis Blight': {
    disease: 'Pourriture du Rachis',
    symptoms: 'Pourriture brune s\'étendant le long de la nervure centrale de la palme.',
    treatment: 'Enlever les débris végétaux et palmes mortes. Traitements préventifs au cuivre.',
    prevention: 'Maintenir la vigueur de l\'arbre par une fertilisation équilibrée.'
  },
  'White Scale': {
    disease: 'Cochenille Blanche (Parlatoria blanchardi)',
    symptoms: 'Petites écailles blanches sur les feuilles et pétioles, jaunissement des palmes.',
    treatment: 'Taille des feuilles infestées, huiles minérales. Insecticides systémiques (Thiaméthoxame) si nécessaire.',
    prevention: 'Favoriser les prédateurs naturels (coccinelles).'
  },
  'Healthy': {
    disease: 'Échantillon Sain',
    symptoms: 'Feuilles vert profond, croissance vigoureuse, absence de taches.',
    treatment: 'Aucun traitement nécessaire.',
    prevention: 'Irrigation régulière, fertilisation annuelle équilibrée, taille d\'entretien.'
  }
};

// Fonction utilitaire pour trouver une recommandation par mot-clé
export const getRecommendation = (diseaseName: string): Recommendation | null => {
  const name = diseaseName.toLowerCase();
  for (const key in RECOMMENDATIONS) {
    if (name.includes(key.toLowerCase()) || key.toLowerCase().includes(name)) {
      return RECOMMENDATIONS[key];
    }
  }
  return null;
};
