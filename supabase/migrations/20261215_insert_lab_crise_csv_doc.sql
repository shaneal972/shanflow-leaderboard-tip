-- ==============================================================================
-- MIGRATION PRODUCTION : AJOUT ATELIER GESTION DE CRISE DOCUMENTAIRE (15-12-2026)
-- Date : 2026-12-15 | Schéma dédié : tip | Serveur : supabase.shandev.cloud
-- ==============================================================================

BEGIN;

INSERT INTO tip.sf_labs (
  id,
  titre,
  description,
  domaine,
  palier,
  points_total,
  points_auto_validation,
  badge_id,
  ticket_id,
  fichier_modele_nom,
  fichier_modele_url,
  duree_estimee,
  statut
)
VALUES (
  'tp-bur-05-crise-csv-doc',
  'Gestion de crise documentaire : encodage CSV, archive .odt & export PDF — LibreOffice',
  'Atelier de clôture Palier 2 (2h00, LibreOffice 26.8 Calc & Writer — 75 % guidé / 25 % défi + Bonus Expert) pour Sandrine MOULIN (Exploitation & Stock Jarry). Suite à une micro-coupure EDF, réparez un export ERP CSV aux accents cassés (UTF-8, séparateur virgule, décimales US), inspectez l''archive ZIP d''un .odt pour extraire une preuve forensique, nettoyez le rapport de crise et configurez la récupération automatique + export PDF conforme.',
  'bureautique',
  'Palier 2',
  200,
  100,
  'office_collab_pilot',
  NULL,
  'KLF_Stock_Urgence_CSV_BRUT.csv',
  '/api/lab/download-sample?labId=tp-bur-05-crise-csv-doc&part=csv',
  '2h00',
  'a_venir'
)
ON CONFLICT (id) DO UPDATE SET
  titre = EXCLUDED.titre,
  description = EXCLUDED.description,
  palier = EXCLUDED.palier,
  points_total = EXCLUDED.points_total,
  points_auto_validation = EXCLUDED.points_auto_validation,
  fichier_modele_nom = EXCLUDED.fichier_modele_nom,
  fichier_modele_url = EXCLUDED.fichier_modele_url,
  duree_estimee = EXCLUDED.duree_estimee,
  statut = EXCLUDED.statut;

COMMIT;
