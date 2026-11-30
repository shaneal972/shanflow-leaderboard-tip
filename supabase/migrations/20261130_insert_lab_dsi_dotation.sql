-- ==============================================================================
-- MIGRATION PRODUCTION : AJOUT ATELIER TP PUBLIPOSTAGE DSI DOTATION (01-12-2026)
-- Date : 2026-11-30 | Schéma dédié : tip | Serveur : supabase.shandev.cloud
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
  'tp-bur-04-dsi-dotation',
  'Publipostage DSI & Nettoyage Base RH/Parc (85 agents) — 75 % Guidé',
  'TP de 4 heures (75 % guidé / 25 % défi autonomie) pour Marc VERDIER (DSI KLF). Acte 1 : assainir le fichier Excel des 85 collaborateurs (espaces parasites, civilités, codes postaux à 5 chiffres, lignes vides). Acte 2 : réparer le modèle Word (bouton ¶), verrouiller le format de date français et ajouter la règle conditionnelle matériel.',
  'bureautique',
  'Palier 2',
  200,
  100,
  'office_collab_pilot',
  NULL,
  'KLF_DSI_Dotations_85_BRUT.xlsx',
  '/api/lab/download-sample?labId=tp-bur-04-dsi-dotation',
  '4h00',
  'ouvert'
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
