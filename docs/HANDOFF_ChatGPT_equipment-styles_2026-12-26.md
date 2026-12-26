# Handoff for ChatGPT: style every item for Outer Corefall equipment (Dec 26, 2026)

## Your job
Write a style specification for each item in the list at the end. Claude builds the items in Equipment Studio from your specifications. Do not edit the GitHub repository or any game setting. Deliver files to Mitchell, who passes them to Claude.

## Game and art direction
- Outer Corefall: Second Earth, Godot 4.7, third person, about 30 frames per second on a laptop.
- Setting: a modern-to-near-future colony on a second Earth. Wood is scarce.
- Art style: muted, hand-painted, semi-stylized (Art Style 1). Not photo-realistic and not cartoon-flat.
- No blocky or placeholder shapes.
- All characters are adults. Keep revealing outfits non-explicit: intimate areas stay covered.
- Every design must be original. No real brands or logos, and nothing that copies a character from a film, game, comic or anime.

## Bodies
- Male and female base bodies, both 5 ft 10 in, T-pose bind, facing forward.
- Bones: Hips, Spine, Chest, Neck, Head, Clavicle_L/R, UpperArm_L/R, ForeArm_L/R, Hand_L/R, Thigh_L/R, Shin_L/R, Foot_L/R, and fingers Thumb, Index, Middle, Ring, Pinky (_1 to _3, _L/_R).
- Unisex items need one design with fit notes for each body.

## What the builder can do
- Garments are generated from the body shape, so they follow each body. Rigid pieces attach to one bone.
- Colors: any hex value (main, second, trim, sole, lace).
- Fabrics: plain, twill, denim, ripstop, knit, leather, webbing.
- Finishes: matte, satin, gloss, metallic.
- Patterns: solid, woodland, multicam, desert, urban, snow, digital, tiger, flecktarn, stripes, plaid, checker, polka, hazard, animal prints, custom image.
- Sliders: wear, dirt, age.
- Custom pattern images work on tops, bottoms and armor: seamless square PNG, 1024 x 1024, named <id>_tile.png.
- It does not take a finished 3D model or a painted texture wrapped to the body. Describe shapes so they can be modeled.

## Item status
- ready: a model exists. Give colors, fabric, finish, pattern and wear.
- close: a stand-in exists. Give the same, plus every part that makes this item different.
- new: nothing exists. Give the full part-by-part description.

## What to send for each item
Keep the id exactly as listed. Use inches and pounds. Return valid JSON in this shape:

```json
{
  "id": "steel_toe_industrial_mining_boots",
  "summary": "one or two sentences on the look and where it comes from in the colony",
  "bodies": "both",
  "slot": "footwear",
  "layer": "clothing",
  "rarity": "uncommon",
  "weight_lb": 4,
  "stats": {"armor": 2, "warmth": 1},
  "colors": {"main": "#6b4a2e", "second": "#2b2b2b", "trim": "#8d8f91", "sole": "#1c1a18", "lace": "#2a2018"},
  "fabric": "leather",
  "finish": "matte",
  "pattern": "solid",
  "wear": 0.4, "dirt": 0.3, "age": 0.2,
  "parts": [
    {"name": "toe cap", "covers": "front 2.5 in of each foot", "thickness_in": 0.2,
     "offset_from_skin_in": 0.35, "material": "brushed steel", "color": "#8d8f91",
     "bone": "Foot_L and Foot_R", "rigid": true}
  ],
  "fit_male": "notes",
  "fit_female": "notes",
  "hides_body": ["feet", "ankles"],
  "hides_layers": ["socks"],
  "clips_to_watch": "pant cuffs over the boot shaft",
  "max_triangles": 6000,
  "reference_image": "steel_toe_industrial_mining_boots_ref.png"
}
```

Field rules:
- slot: keep the listed slot. If it is wrong, change it and say why in summary.
- layer: underwear, clothing or outer.
- stats: use the stat names and rarity ranges from your Clothing Equipment System Design v2 (ask Mitchell to attach it if you don't have it). Rare items should be clearly better than Common ones.
- weight_lb: the listed number is Claude's draft. Correct it. Bag caps are small 60, medium 80, large 100, tactical 110 lb, and the character starts with a 100 lb total limit.
- Bags: also give capacity_class (small, medium, large or tactical). Small accessories such as belt pouches may omit it.
- max_triangles: up to 2,000 for a small accessory, 8,000 for one garment, 20,000 for a full outfit.
- Full outfits: list the parts in groups (top, bottom, footwear, accessories).
- parts: measure from landmarks (mid-thigh, 2 in above the wrist, and so on), not from screen positions.

## Reference images
For each close or new item, supply one PNG with front, side and back views on a plain background, named <id>_ref.png. Show the item on a plain mannequin, with no text in the image.

## Delivery
- One category per batch, in the order listed. Split category 13 into two batches.
- Name files batch_<category number>_styles.json (a JSON array) and zip it with that batch's images.
- End each batch with a short note: assumptions made and questions for Mitchell.
- Start with category 1. Wait for Mitchell's approval of the look before category 2.

## Items
Columns: id | name | rarity | bodies | slot | draft lb | status


### 1. Footwear (Shoes & Boots)
canvas_deck_shoes | Canvas Deck Shoes | common | male | footwear | 3 | close
low_top_suede_flats | Low-Top Suede Flats | common | female | footwear | 3 | close
worn_canvas_sneakers | Worn Canvas Sneakers | common | unisex | footwear | 3 | ready
scuffed_leather_slip_on_loafers | Scuffed Leather Slip-On Loafers | common | male | footwear | 3 | close
strappy_flat_gladiator_sandals | Strappy Flat Gladiator Sandals | common | female | footwear | 3 | close
colony_issue_rubber_work_boots | Colony-Issue Rubber Work Boots | common | unisex | footwear | 4 | close
waterproof_insulated_hiking_boots | Waterproof Insulated Hiking Boots | uncommon | male | footwear | 4 | ready
knee_high_reinforced_riding_boots | Knee-High Reinforced Riding Boots | uncommon | female | footwear | 4 | ready
steel_toe_industrial_mining_boots | Steel-Toe Industrial Mining Boots | uncommon | unisex | footwear | 4 | ready
suede_desert_chukka_boots | Suede Desert Chukka Boots | uncommon | male | footwear | 4 | new
chunky_platform_combat_boots | Chunky Platform Combat Boots | uncommon | female | footwear | 4 | close
all_terrain_trail_running_shoes | All-Terrain Trail Running Shoes | uncommon | unisex | footwear | 3 | ready
shock_absorbing_paratrooper_jump_boots | Shock-Absorbing Paratrooper Jump Boots | rare | male | footwear | 4 | ready
carbon_plated_agile_recon_boots | Carbon-Plated Agile Recon Boots | rare | female | footwear | 4 | close
magnetic_grip_exo_boots | Magnetic-Grip Exo-Boots | rare | unisex | footwear | 4 | close
heavy_cleat_titanium_assault_boots | Heavy-Cleat Titanium Assault Boots | rare | male | footwear | 4 | new
glossy_thigh_high_tactical_stiletto_boots | Glossy Thigh-High Tactical Stiletto Boots | rare | female | footwear | 4 | close
thermal_regulated_crater_crawler_boots | Thermal-Regulated Crater-Crawler Boots | rare | unisex | footwear | 4 | close

### 2. Lower Body (Pants, Shorts & Skirts)
cotton_chino_shorts | Cotton Chino Shorts | common | male | pants | 1.5 | ready
pleated_cotton_knee_length_skirt | Pleated Cotton Knee-Length Skirt | common | female | pants | 1.5 | close
faded_straight_leg_denim_jeans | Faded Straight-Leg Denim Jeans | common | unisex | pants | 1.5 | ready
relaxed_fit_khaki_cargo_shorts | Relaxed-Fit Khaki Cargo Shorts | common | male | pants | 1.5 | new
high_waisted_denim_mini_shorts | High-Waisted Denim Mini-Shorts | common | female | pants | 1.5 | new
colony_mechanic_coverall_bottoms | Colony Mechanic Coverall Bottoms | common | unisex | pants | 1.5 | close
heavy_duty_canvas_work_shorts | Heavy-Duty Canvas Work Shorts | uncommon | male | pants | 1.5 | close
tactical_utility_mini_skirt_with_undershorts | Tactical Utility Mini-Skirt with Undershorts | uncommon | female | pants | 1.5 | close
ripstop_multi_pocket_cargo_pants | Ripstop Multi-Pocket Cargo Pants | uncommon | unisex | pants | 1.5 | ready
reinforced_knee_pad_mechanic_jeans | Reinforced Knee-Pad Mechanic Jeans | uncommon | male | pants | 1.5 | close
grommet_accented_side_slit_mini_skirt | Grommet-Accented Side-Slit Mini-Skirt | uncommon | female | pants | 1.5 | new
fleece_lined_expedition_trekking_pants | Fleece-Lined Expedition Trekking Pants | uncommon | unisex | pants | 1.5 | close
kevlar_weave_combat_trousers | Kevlar-Weave Combat Trousers | rare | male | pants | 1.5 | ready
layered_ballistic_mesh_tactical_skirt | Layered Ballistic-Mesh Tactical Skirt | rare | female | pants | 1.5 | new
fire_retardant_nomex_flight_pants | Fire-Retardant Nomex Flight Pants | rare | unisex | pants | 1.5 | close
baggy_pleated_gold_trimmed_shinobi_hakama | Baggy Pleated Gold-Trimmed Shinobi Hakama | rare | male | pants | 1.5 | new
slashed_faux_leather_flared_catsuit_pants | Slashed Faux-Leather Flared Catsuit Pants | rare | female | pants | 1.5 | new
core_shielded_hazard_containment_slacks | Core-Shielded Hazard Containment Slacks | rare | unisex | pants | 1.5 | close

### 3. Upper Body (Shirts & Tops)
short_sleeve_polo_shirt | Short-Sleeve Polo Shirt | common | male | shirt | 0.8 | ready
sleeveless_ribbed_tank_top | Sleeveless Ribbed Tank Top | common | female | shirt | 0.8 | ready
standard_cotton_crewneck_t_shirt | Standard Cotton Crewneck T-Shirt | common | unisex | shirt | 0.8 | ready
open_collar_linen_button_up | Open-Collar Linen Button-Up | common | male | shirt | 0.8 | close
cropped_long_sleeve_thermal_top | Cropped Long-Sleeve Thermal Top | common | female | shirt | 0.8 | close
flannel_button_up_work_shirt | Flannel Button-Up Work Shirt | common | unisex | shirt | 0.8 | ready
heavy_duty_canvas_utility_overshirt | Heavy-Duty Canvas Utility Overshirt | uncommon | male | shirt | 0.8 | close
fitted_breathable_mesh_sports_top | Fitted Breathable Mesh Sports Top | uncommon | female | shirt | 0.8 | close
moisture_wicking_compression_shirt | Moisture-Wicking Compression Shirt | uncommon | unisex | shirt | 0.8 | close
sleeveless_red_button_front_brawler_vest | Sleeveless Red Button-Front Brawler Vest | uncommon | male | shirt | 0.8 | new
fitted_teal_v_neck_adventure_tee | Fitted Teal V-Neck Adventure Tee | uncommon | female | shirt | 0.8 | close
quilted_thermal_base_layer_henley | Quilted Thermal Base-Layer Henley | uncommon | unisex | shirt | 0.8 | close
bio_monitoring_smart_fabric_tactical_jersey | Bio-Monitoring Smart-Fabric Tactical Jersey | rare | male | shirt | 0.8 | close
temperature_adapting_micro_weave_bodysuit_top | Temperature-Adapting Micro-Weave Bodysuit Top | rare | female | shirt | 0.8 | new
kevlar_lined_concealed_armor_undershirt | Kevlar-Lined Concealed-Armor Undershirt | rare | unisex | shirt | 0.8 | new
sleeveless_mandarin_collar_gold_trim_tunic | Sleeveless Mandarin-Collar Gold-Trim Tunic | rare | male | shirt | 0.8 | new
ribbon_laced_gothic_halter_crop_top | Ribbon-Laced Gothic Halter Crop Top | rare | female | shirt | 0.8 | new
energy_dissipating_faraday_under_tunic | Energy-Dissipating Faraday Under-Tunic | rare | unisex | shirt | 0.8 | new

### 4. Gloves & Handwear
thin_cotton_driving_gloves | Thin Cotton Driving Gloves | common | male | gloves | 0.4 | close
lace_trimmed_fingerless_wrist_gloves | Lace-Trimmed Fingerless Wrist Gloves | common | female | gloves | 0.4 | new
knit_fingerless_wool_gloves | Knit Fingerless Wool Gloves | common | unisex | gloves | 0.4 | ready
canvas_utility_work_gloves | Canvas Utility Work Gloves | common | male | gloves | 0.4 | ready
thin_satin_evening_gloves | Thin Satin Evening Gloves | common | female | gloves | 0.4 | new
latex_medical_exam_gloves | Latex Medical Exam Gloves | common | unisex | gloves | 0.4 | close
padded_fingerless_weightlifting_gloves | Padded Fingerless Weightlifting Gloves | uncommon | male | gloves | 0.4 | close
insulated_fleece_lined_winter_gloves | Insulated Fleece-Lined Winter Gloves | uncommon | female | gloves | 0.4 | close
suede_leather_work_gloves | Suede Leather Work Gloves | uncommon | unisex | gloves | 0.4 | ready
stitched_leather_biker_gauntlets | Stitched Leather Biker Gauntlets | uncommon | male | gloves | 0.4 | new
ribbed_knit_elbow_length_arm_warmers | Ribbed Knit Elbow-Length Arm Warmers | uncommon | female | gloves | 0.4 | new
reinforced_mechanic_grip_gloves | Reinforced Mechanic Grip Gloves | uncommon | unisex | gloves | 0.4 | ready
servo_assisted_heavy_lifting_gloves | Servo-Assisted Heavy Lifting Gloves | rare | male | gloves | 0.4 | new
kevlar_reinforced_cut_proof_recon_gloves | Kevlar-Reinforced Cut-Proof Recon Gloves | rare | female | gloves | 0.4 | new
hard_knuckle_tactical_assault_gloves | Hard-Knuckle Tactical Assault Gloves | rare | unisex | gloves | 0.4 | new
armored_paneled_sci_fi_hero_gloves | Armored Paneled Sci-Fi Hero Gloves | rare | male | gloves | 0.4 | new
silver_clawed_opera_length_leather_gloves | Silver-Clawed Opera-Length Leather Gloves | rare | female | gloves | 0.4 | new
high_voltage_arc_flash_insulated_gauntlets | High-Voltage Arc-Flash Insulated Gauntlets | rare | unisex | gloves | 0.4 | close

### 5. Chest Armor
quilted_canvas_field_vest | Quilted Canvas Field Vest | common | male | torso_armor | 6 | new
cropped_denim_utility_vest | Cropped Denim Utility Vest | common | female | torso_armor | 6 | new
high_visibility_reflective_construction_vest | High-Visibility Reflective Construction Vest | common | unisex | torso_armor | 6 | ready
heavy_leather_biker_jacket | Heavy Leather Biker Jacket | common | male | outer_torso | 3 | close
fitted_faux_leather_moto_vest | Fitted Faux-Leather Moto Vest | common | female | torso_armor | 6 | new
padded_puffer_vest | Padded Puffer Vest | common | unisex | torso_armor | 6 | close
molle_tactical_load_bearing_vest | MOLLE Tactical Load-Bearing Vest | uncommon | male | torso_armor | 6 | close
cropped_reinforced_motocross_chest_guard | Cropped Reinforced Motocross Chest Guard | uncommon | female | torso_armor | 6 | new
padded_riot_control_chest_protector | Padded Riot-Control Chest Protector | uncommon | unisex | torso_armor | 6 | new
studded_leather_cross_strap_chest_harness | Studded Leather Cross-Strap Chest Harness | uncommon | male | torso_armor | 6 | new
strappy_underbust_leather_buckle_harness | Strappy Underbust Leather Buckle Harness | uncommon | female | torso_armor | 6 | new
heavy_welder_s_leather_apron_mantle | Heavy Welder's Leather Apron & Mantle | uncommon | unisex | torso_armor | 6 | new
composite_alloy_exo_frame_cuirass | Composite Alloy Exo-Frame Cuirass | rare | male | torso_armor | 6 | new
articulated_carbon_fiber_recon_vest | Articulated Carbon-Fiber Recon Vest | rare | female | torso_armor | 6 | new
ceramic_plate_ballistic_carrier_rig | Ceramic-Plate Ballistic Carrier Rig | rare | unisex | torso_armor | 6 | ready
asymmetrical_multi_belt_pauldron_chest_rig | Asymmetrical Multi-Belt Pauldron Chest Rig | rare | male | torso_armor | 6 | new
form_fitting_molded_tactical_corset_plate | Form-Fitting Molded Tactical Corset Plate | rare | female | torso_armor | 6 | new
core_energy_deflection_hazard_chestplate | Core-Energy Deflection Hazard Chestplate | rare | unisex | torso_armor | 6 | new

### 6. Arm Armor
rawhide_archer_s_armguard | Rawhide Archer's Armguard | common | male | arm_armor | 3 | new
stitched_leather_wrist_cuffs | Stitched Leather Wrist Cuffs | common | female | arm_armor | 3 | new
duct_taped_magazine_forearm_wraps | Duct-Taped Magazine Forearm Wraps | common | unisex | arm_armor | 3 | new
padded_cotton_elbow_sleeves | Padded Cotton Elbow Sleeves | common | male | arm_armor | 3 | new
ribbon_tied_forearm_wraps | Ribbon-Tied Forearm Wraps | common | female | arm_armor | 3 | new
padded_skateboarding_elbow_pads | Padded Skateboarding Elbow Pads | common | unisex | arm_armor | 3 | ready
riot_police_polycarbonate_forearm_shields | Riot-Police Polycarbonate Forearm Shields | uncommon | male | arm_armor | 3 | new
lightweight_kevlar_sleeve_bracers | Lightweight Kevlar-Sleeve Bracers | uncommon | female | arm_armor | 3 | new
hard_shell_motocross_elbow_forearm_guards | Hard-Shell Motocross Elbow & Forearm Guards | uncommon | unisex | arm_armor | 3 | close
layered_leather_mercenary_pauldron_guard | Layered Leather Mercenary Pauldron & Guard | uncommon | male | arm_armor | 3 | new
fitted_mesh_backed_forearm_bracers | Fitted Mesh-Backed Forearm Bracers | uncommon | female | arm_armor | 3 | new
reinforced_steel_mesh_butcher_s_gauntlet_guards | Reinforced Steel-Mesh Butcher's Gauntlet Guards | uncommon | unisex | arm_armor | 3 | new
pneumatic_shock_absorbing_arm_bracers | Pneumatic Shock-Absorbing Arm Bracers | rare | male | arm_armor | 3 | new
low_profile_carbon_weave_tactical_sleeves | Low-Profile Carbon-Weave Tactical Sleeves | rare | female | arm_armor | 3 | new
articulated_titanium_vambraces | Articulated Titanium Vambraces | rare | unisex | arm_armor | 3 | new
red_piped_composite_tactical_arm_guards | Red-Piped Composite Tactical Arm Guards | rare | male | arm_armor | 3 | new
articulated_chrome_valkyrie_forearm_plates | Articulated Chrome Valkyrie Forearm Plates | rare | female | arm_armor | 3 | new
grounded_copper_coil_arc_shield_bracers | Grounded Copper-Coil Arc-Shield Bracers | rare | unisex | arm_armor | 3 | new

### 7. Leg Armor
heavy_leather_brush_chaps | Heavy Leather Brush Chaps | common | male | leg_armor | 2 | new
thick_neoprene_knee_braces | Thick Neoprene Knee Braces | common | female | leg_armor | 2 | new
padded_rollerblade_knee_pads | Padded Rollerblade Knee Pads | common | unisex | leg_armor | 2 | ready
canvas_shin_gaiters | Canvas Shin Gaiters | common | male | leg_armor | 2 | new
belted_faux_leather_thigh_garters | Belted Faux-Leather Thigh Garters | common | female | leg_armor | 2 | new
plastic_soccer_shin_guards | Plastic Soccer Shin Guards | common | unisex | leg_armor | 2 | new
tactical_drop_leg_holster_thigh_rig | Tactical Drop-Leg Holster & Thigh Rig | uncommon | male | leg_armor | 2 | close
lightweight_composite_shin_knee_greaves | Lightweight Composite Shin & Knee Greaves | uncommon | female | leg_armor | 2 | new
hinged_motocross_knee_shin_guards | Hinged Motocross Knee & Shin Guards | uncommon | unisex | leg_armor | 2 | new
gold_strapped_cross_wrap_shin_guards | Gold-Strapped Cross-Wrap Shin Guards | uncommon | male | leg_armor | 2 | new
chain_draped_buckle_belt_thigh_skirt_rig | Chain-Draped Buckle Belt Thigh Skirt-Rig | uncommon | female | leg_armor | 2 | new
industrial_logger_s_cut_resistant_leggings | Industrial Logger's Cut-Resistant Leggings | uncommon | unisex | leg_armor | 2 | new
heavy_ballistic_plate_riot_greaves | Heavy Ballistic-Plate Riot Greaves | rare | male | leg_armor | 2 | new
agile_carbon_fiber_articulated_leg_guards | Agile Carbon-Fiber Articulated Leg Guards | rare | female | leg_armor | 2 | new
exo_skeleton_assisted_thigh_knee_braces | Exo-Skeleton Assisted Thigh & Knee Braces | rare | unisex | leg_armor | 2 | new
reinforced_paneled_hero_suit_shin_plates | Reinforced Paneled Hero Suit Shin Plates | rare | male | leg_armor | 2 | new
slouchy_ribbed_knit_garter_clip_thigh_socks | Slouchy Ribbed-Knit Garter-Clip Thigh Socks | rare | female | leg_armor | 2 | new
radiation_shielded_lead_weave_thigh_guards | Radiation-Shielded Lead-Weave Thigh Guards | rare | unisex | leg_armor | 2 | new

### 8. Helmets & Headgear (Hats To Military)
wide_brim_canvas_boonie_hat | Wide-Brim Canvas Boonie Hat | common | male | head | 2 | close
straw_canvas_sun_visor | Straw/Canvas Sun Visor | common | female | head | 2 | ready
colony_issue_baseball_cap | Colony-Issue Baseball Cap | common | unisex | head | 2 | ready
stitched_band_wide_field_sun_hat | Stitched-Band Wide Field Sun Hat | common | male | head | 2 | new
neon_cat_ear_headband | Neon Cat-Ear Headband | common | female | head | 2 | ready
knit_fold_over_beanie | Knit Fold-Over Beanie | common | unisex | head | 2 | ready
off_road_dirtbike_helmet_with_visor | Off-Road Dirtbike Helmet with Visor | uncommon | male | head | 2 | new
open_face_scooter_helmet | Open-Face Scooter Helmet | uncommon | female | head | 2 | new
full_face_street_motorcycle_helmet | Full-Face Street Motorcycle Helmet | uncommon | unisex | head | 2 | new
distressed_leather_aviator_cap | Distressed Leather Aviator Cap | uncommon | male | head | 2 | new
ruffled_lace_maid_headpiece | Ruffled Lace Maid Headpiece | uncommon | female | head | 2 | new
osha_rated_construction_hard_hat | OSHA-Rated Construction Hard Hat | uncommon | unisex | head | 2 | ready
high_cut_tactical_helmet_with_rails | High-Cut Tactical Helmet with Rails | rare | male | head | 2 | close
lightweight_recon_ballistic_helmet_with_flip_visor | Lightweight Recon Ballistic Helmet with Flip-Visor | rare | female | head | 2 | close
kevlar_pasgt_military_combat_helmet | Kevlar PASGT Military Combat Helmet | rare | unisex | head | 2 | ready
matte_black_recon_cowl | Matte-Black Recon Cowl | rare | male | head | 2 | new
sculpted_leather_cat_ear_eye_mask | Sculpted Leather Cat-Ear Eye Mask | rare | female | head | 2 | new
sealed_hazmat_core_mining_respirator_helmet | Sealed Hazmat/Core-Mining Respirator Helmet | rare | unisex | head | 2 | new

### 9. Glasses & Eyewear
plastic_aviator_sunglasses | Plastic Aviator Sunglasses | common | male | eyewear | 0.2 | ready
oversized_tortoiseshell_sunglasses | Oversized Tortoiseshell Sunglasses | common | female | eyewear | 0.2 | close
wire_frame_prescription_glasses | Wire-Frame Prescription Glasses | common | unisex | eyewear | 0.2 | ready
square_matte_black_wayfarers | Square Matte-Black Wayfarers | common | male | eyewear | 0.2 | ready
cat_eye_retro_tinted_shades | Cat-Eye Retro Tinted Shades | common | female | eyewear | 0.2 | ready
clear_workshop_safety_glasses | Clear Workshop Safety Glasses | common | unisex | eyewear | 0.2 | close
sealed_dust_sandstorm_goggles | Sealed Dust & Sandstorm Goggles | uncommon | male | eyewear | 0.2 | close
sleek_mirrored_visor_glasses | Sleek Mirrored Visor Glasses | uncommon | female | eyewear | 0.2 | close
polarized_wrap_around_sport_shades | Polarized Wrap-Around Sport Shades | uncommon | unisex | eyewear | 0.2 | ready
brass_rimmed_steampunk_goggles | Brass-Rimmed Steampunk Goggles | uncommon | male | eyewear | 0.2 | new
rimless_heart_tinted_club_glasses | Rimless Heart-Tinted Club Glasses | uncommon | female | eyewear | 0.2 | new
tinted_ski_snow_goggles | Tinted Ski/Snow Goggles | uncommon | unisex | eyewear | 0.2 | close
low_light_night_vision_monocle_rig | Low-Light Night-Vision Monocle Rig | rare | male | eyewear | 0.2 | new
ar_hud_smart_reconnaissance_glasses | AR-HUD Smart Reconnaissance Glasses | rare | female | eyewear | 0.2 | new
ballistic_rated_tactical_eye_pro_goggles | Ballistic-Rated Tactical Eye-Pro Goggles | rare | unisex | eyewear | 0.2 | ready
cyberpunk_slit_led_visor_shades | Cyberpunk Slit-LED Visor Shades | rare | male | eyewear | 0.2 | new
holographic_butterfly_tactical_visor | Holographic Butterfly Tactical Visor | rare | female | eyewear | 0.2 | new
auto_dimming_welding_core_flash_goggles | Auto-Dimming Welding & Core-Flash Goggles | rare | unisex | eyewear | 0.2 | new

### 10. Necklaces & Neckwear
leather_cord_with_brass_washer_pendant | Leather Cord with Brass Washer Pendant | common | male | neck | 0.2 | new
thin_silver_chain_with_bead | Thin Silver Chain with Bead | common | female | neck | 0.2 | new
braided_hemp_cord_necklace | Braided Hemp Cord Necklace | common | unisex | neck | 0.2 | new
thick_steel_curb_chain | Thick Steel Curb Chain | common | male | neck | 0.2 | new
velvet_ribbon_choker | Velvet Ribbon Choker | common | female | neck | 0.2 | new
simple_cotton_bandana | Simple Cotton Bandana | common | unisex | neck | 0.2 | close
paracord_survival_lanyard_with_whistle | Paracord Survival Lanyard with Whistle | uncommon | male | neck | 0.2 | new
stainless_steel_locket_pendant | Stainless Steel Locket Pendant | uncommon | female | neck | 0.2 | new
stamped_metal_colony_id_dog_tags | Stamped Metal Colony ID Dog Tags | uncommon | unisex | neck | 0.2 | new
high_collar_leather_buckle_choker | High-Collar Leather Buckle Choker | uncommon | male | neck | 0.2 | new
gold_medallion_coin_necklace | Gold Medallion Coin Necklace | uncommon | female | neck | 0.2 | new
fleece_neck_gaiter_balaclava | Fleece Neck Gaiter / Balaclava | uncommon | unisex | neck | 0.2 | close
sub_vocal_throat_mic_comms_collar | Sub-Vocal Throat-Mic Comms Collar | rare | male | neck | 0.2 | close
micro_filtration_electronic_air_purifier_necklace | Micro-Filtration Electronic Air-Purifier Necklace | rare | female | neck | 0.2 | new
personal_geiger_counter_radiation_dosimeter_tag | Personal Geiger-Counter & Radiation Dosimeter Tag | rare | unisex | neck | 0.2 | new
crimson_glow_core_fiber_neck_seal | Crimson-Glow Core-Fiber Neck Seal | rare | male | neck | 0.2 | new
ornate_serpent_crest_gold_choker | Ornate Serpent-Crest Gold Choker | rare | female | neck | 0.2 | new
core_crystal_resonance_pendant | Core-Crystal Resonance Pendant | rare | unisex | neck | 0.2 | new

### 11. Rings
scuffed_brass_signet_ring | Scuffed Brass Signet Ring | common | male | ring | 0.05 | new
thin_sterling_silver_stackable_ring | Thin Sterling Silver Stackable Ring | common | female | ring | 0.05 | ready
plain_copper_band | Plain Copper Band | common | unisex | ring | 0.05 | ready
brushed_steel_thumb_ring | Brushed Steel Thumb Ring | common | male | ring | 0.05 | new
knotted_minimalist_rose_gold_ring | Knotted Minimalist Rose-Gold Ring | common | female | ring | 0.05 | new
silicone_athletic_wedding_band | Silicone Athletic Wedding Band | common | unisex | ring | 0.05 | ready
tungsten_carbide_heavy_ring | Tungsten Carbide Heavy Ring | uncommon | male | ring | 0.05 | ready
braided_stainless_steel_ring | Braided Stainless Steel Ring | uncommon | female | ring | 0.05 | new
brushed_titanium_band | Brushed Titanium Band | uncommon | unisex | ring | 0.05 | ready
engraved_skull_crest_band | Engraved Skull-Crest Band | uncommon | male | ring | 0.05 | new
tear_drop_emerald_accent_ring | Tear-Drop Emerald Accent Ring | uncommon | female | ring | 0.05 | new
hidden_compartment_pill_compass_ring | Hidden-Compartment Pill/Compass Ring | uncommon | unisex | ring | 0.05 | new
encrypted_colony_security_keycard_ring | Encrypted Colony Security Keycard Ring | rare | male | ring | 0.05 | new
micro_laser_cutter_utility_ring | Micro-Laser Cutter Utility Ring | rare | female | ring | 0.05 | new
biometric_health_tracking_smart_ring | Biometric Health-Tracking Smart Ring | rare | unisex | ring | 0.05 | new
heavy_chrono_dial_navigator_ring | Heavy Chrono-Dial Navigator Ring | rare | male | ring | 0.05 | new
articulated_claw_tip_midi_ring_set | Articulated Claw-Tip Midi Ring Set | rare | female | ring | 0.05 | new
grounded_anti_static_core_mineral_ring | Grounded Anti-Static Core-Mineral Ring | rare | unisex | ring | 0.05 | new

### 12. Other Accessories (Backpacks, Belts & Wristwear)
classic_stitched_leather_belt | Classic Stitched Leather Belt | common | male | belt | 1 | ready
thin_braided_waist_belt | Thin Braided Waist Belt | common | female | belt | 1 | new
canvas_school_backpack | Canvas School Backpack | common | unisex | back | 3 | ready
wide_canvas_military_web_belt | Wide Canvas Military Web Belt | common | male | belt | 1 | ready
faux_leather_ring_buckle_belt | Faux-Leather Ring-Buckle Belt | common | female | belt | 1 | new
digital_plastic_wristwatch | Digital Plastic Wristwatch | common | unisex | wrist | 0.2 | ready
heavy_duty_tool_belt_with_pouches | Heavy-Duty Tool Belt with Pouches | uncommon | male | belt | 1 | ready
crossbody_courier_sling_bag | Crossbody Courier Sling Bag | uncommon | female | back | 3 | new
40l_frame_hiking_backpack | 40L Frame Hiking Backpack | uncommon | unisex | back | 3 | ready
double_buckle_leather_mercenary_waist_rig | Double-Buckle Leather Mercenary Waist Rig | uncommon | male | belt | 1 | new
chain_linked_multi_ring_punk_belt | Chain-Linked Multi-Ring Punk Belt | uncommon | female | belt | 1 | new
rugged_analog_compass_watch | Rugged Analog Compass Watch | uncommon | unisex | wrist | 0.2 | close
wrist_mounted_gps_core_scanner_pad | Wrist-Mounted GPS & Core-Scanner Pad | rare | male | wrist | 0.2 | new
compact_kinetic_charger_wrist_cuff | Compact Kinetic-Charger Wrist Cuff | rare | female | wrist | 0.2 | new
tactical_hydration_molle_assault_pack | Tactical Hydration & MOLLE Assault Pack | rare | unisex | back | 3 | close
tactical_dual_strap_utility_harness | Tactical Dual-Strap Utility Harness | rare | male | torso_armor | 6 | new
metallic_o_ring_harness_belt | Metallic O-Ring Harness Belt | rare | female | belt | 1 | new
quick_release_tactical_utility_rig_belt | Quick-Release Tactical Utility Rig Belt | rare | unisex | belt | 1 | close

### 13. Cosplay & Character Costumes (Expanded)
scrapyard_brawler_set | Scrapyard Brawler Set | common | male | full_body | 5 | new
survey_cartographer_set | Survey Cartographer Set | common | female | full_body | 5 | new
cardboard_duct_tape_mech_armor | Cardboard Duct-Tape Mech Armor | common | unisex | torso_armor | 6 | new
budget_retro_detective_trench_coat_fedora | Budget Retro Detective Trench Coat & Fedora | common | male | full_body | 5 | new
simple_ribbed_cat_girl_lounge_set | Simple Ribbed Cat-Girl Lounge Set | common | female | full_body | 5 | new
faded_foam_medieval_knight_helmet_tunic | Faded Foam Medieval Knight Helmet & Tunic | common | unisex | full_body | 5 | new
thrift_store_karate_gi_with_black_belt | Thrift-Store Karate Gi with Black Belt | common | male | full_body | 5 | new
sailor_collar_deck_officer_uniform | Sailor-Collar Deck Officer Uniform | common | female | full_body | 5 | new
paper_mache_alien_antennae_foil_jumpsuit | Paper Mache Alien Antennae & Foil Jumpsuit | common | unisex | full_body | 5 | new
sleeveless_gold_trim_shinobi_fighter_outfit_hakama_wraps | Sleeveless Gold-Trim Shinobi Fighter Outfit (Hakama & Wraps) | uncommon | male | full_body | 5 | new
teal_striped_nautical_bikini_pleated_blue_chain_belt_skirt | Teal-Striped Nautical Bikini & Pleated Blue Chain-Belt Skirt | uncommon | female | full_body | 5 | new
tactical_ninja_shinobi_wrap_split_toe_tabi | Tactical Ninja Shinobi Wrap & Split-Toe Tabi | uncommon | unisex | full_body | 5 | new
wasteland_raider_spiked_shoulder_pad_harness | Wasteland Raider Spiked Shoulder Pad & Harness | uncommon | male | torso_armor | 6 | new
off_shoulder_lace_up_gothic_maid_ruched_mini_dress | Off-Shoulder Lace-Up Gothic Maid Ruched Mini-Dress | uncommon | female | full_body | 5 | new
steampunk_brass_riveted_leather_vest_goggles | Steampunk Brass-Riveted Leather Vest & Goggles | uncommon | unisex | torso_armor | 6 | new
red_and_black_masked_vigilante_hoodie_gloves | Red-and-Black Masked Vigilante Hoodie & Gloves | uncommon | male | full_body | 5 | new
olive_green_ribbed_turtleneck_shrug_bikini_garter_socks | Olive-Green Ribbed Turtleneck Shrug, Bikini & Garter Socks | uncommon | female | full_body | 5 | new
cyberpunk_led_trimmed_trench_coat | Cyberpunk LED-Trimmed Trench Coat | uncommon | unisex | outer_torso | 3 | new
desert_nomad_wrapped_tunic_scarf_set | Desert Nomad Wrapped Tunic & Scarf Set | uncommon | male | full_body | 5 | new
pastel_magical_girl_pleated_battle_skirt_ribbon_bow | Pastel Magical-Girl Pleated Battle Skirt & Ribbon Bow | uncommon | female | full_body | 5 | new
victorian_plague_doctor_leather_mask_cloak | Victorian Plague Doctor Leather Mask & Cloak | uncommon | unisex | outer_torso | 3 | new
asymmetrical_buckled_fantasy_mercenary_armor_single_pauldron_dual_belts | Asymmetrical Buckled Fantasy Mercenary Armor (Single Pauldron & Dual Belts) | rare | male | full_body | 5 | new
high_slit_crimson_satin_floral_cheongsam_with_side_lacing_gold_medallion | High-Slit Crimson Satin Floral Cheongsam with Side Lacing & Gold Medallion | rare | female | full_body | 5 | new
high_detail_anime_mecha_pilot_plugsuit | High-Detail Anime Mecha Pilot Plugsuit | rare | unisex | full_body | 5 | new
sleek_black_and_red_paneled_sci_fi_hero_jumpsuit_gloves_boots | Sleek Black-and-Red Paneled Sci-Fi Hero Jumpsuit, Gloves & Boots | rare | male | full_body | 5 | new
night_courier_climbing_suit | Night Courier Climbing Suit | rare | female | full_body | 5 | new
glow_in_the_dark_core_energy_skeleton_suit | Glow-In-The-Dark Core-Energy Skeleton Suit | rare | unisex | full_body | 5 | new
polished_chrome_retro_sci_fi_space_ranger_armor | Polished Chrome Retro-Sci-Fi Space Ranger Armor | rare | male | torso_armor | 6 | new
holographic_cyber_valkyrie_wings_armored_corset | Holographic Cyber-Valkyrie Wings & Armored Corset | rare | female | full_body | 5 | new
fully_functional_led_samurai_kabuto_mempo_mask | Fully Functional LED Samurai Kabuto & Mempo Mask | rare | unisex | full_body | 5 | new
ornate_dark_fantasy_vampire_lord_tailcoat_cape | Ornate Dark-Fantasy Vampire Lord Tailcoat & Cape | rare | male | full_body | 5 | new
golden_trimmed_cyber_empress_bodysuit_floating_halo | Golden-Trimmed Cyber-Empress Bodysuit & Floating Halo | rare | female | full_body | 5 | new
full_body_sealed_star_cruiser_fleet_captain_dress_uniform | Full-Body Sealed Star-Cruiser Fleet Captain Dress Uniform | rare | unisex | full_body | 5 | new

### 14. Alluring & Nightlife Outfits
open_collar_fitted_satin_dress_shirt | Open-Collar Fitted Satin Dress Shirt | common | male | shirt | 0.8 | close
tight_ribbed_bodycon_mini_dress | Tight Ribbed Bodycon Mini-Dress | common | female | full_body | 5 | new
sheer_mesh_long_sleeve_top | Sheer Mesh Long-Sleeve Top | common | unisex | shirt | 0.8 | new
sleeveless_v_neck_club_tank | Sleeveless V-Neck Club Tank | common | male | shirt | 0.8 | ready
high_waisted_faux_leather_leggings | High-Waisted Faux-Leather Leggings | common | female | pants | 1.5 | ready
fitted_black_turtleneck_chains | Fitted Black Turtleneck & Chains | common | unisex | shirt | 0.8 | close
fitted_tailored_vest_with_no_undershirt | Fitted Tailored Vest with No Undershirt | uncommon | male | torso_armor | 6 | new
strappy_lace_up_corset_top_micro_shorts | Strappy Lace-Up Corset Top & Micro-Shorts | uncommon | female | full_body | 5 | new
unbuttoned_black_leather_moto_jacket | Unbuttoned Black Leather Moto-Jacket | uncommon | unisex | outer_torso | 3 | close
slim_fit_wet_look_tuxedo_pants | Slim-Fit Wet-Look Tuxedo Pants | uncommon | male | pants | 1.5 | close
backless_halter_neck_cutout_jumpsuit | Backless Halter-Neck Cutout Jumpsuit | uncommon | female | full_body | 5 | new
fishnet_layered_oversized_street_shirt | Fishnet-Layered Oversized Street Shirt | uncommon | unisex | shirt | 0.8 | new
gold_trimmed_vip_lounge_blazer | Gold-Trimmed VIP Lounge Blazer | rare | male | full_body | 5 | new
fiber_optic_illuminated_cocktail_dress | Fiber-Optic Illuminated Cocktail Dress | rare | female | full_body | 5 | new
velvet_harnessed_tactical_chic_rig | Velvet Harnessed Tactical-Chic Rig | rare | unisex | torso_armor | 6 | new
draped_open_chest_silk_syndicate_shirt | Draped Open-Chest Silk Syndicate Shirt | rare | male | shirt | 0.8 | new
form_fitting_carbon_silk_stealth_bodysuit | Form-Fitting Carbon-Silk Stealth Bodysuit | rare | female | full_body | 5 | new
metallic_liquid_silver_clubwear_set | Metallic Liquid-Silver Clubwear Set | rare | unisex | full_body | 5 | new

### 15. Beach & Resort Wear
solid_color_swim_trunks | Solid-Color Swim Trunks | common | male | underwear_bottom | 0.3 | close
basic_triangle_string_bikini | Basic Triangle String Bikini | common | female | underwear_bottom | 0.3 | ready
rubber_flip_flops | Rubber Flip-Flops | common | unisex | footwear | 3 | close
open_terrycloth_cabana_shirt | Open Terrycloth Cabana Shirt | common | male | shirt | 0.8 | new
knotted_tie_front_beach_cover_up | Knotted Tie-Front Beach Cover-Up | common | female | full_body | 5 | new
oversized_cotton_beach_towel_wrap | Oversized Cotton Beach Towel Wrap | common | unisex | full_body | 5 | new
floral_hawaiian_button_up_shirt | Floral Hawaiian Button-Up Shirt | uncommon | male | shirt | 0.8 | close
one_piece_cutout_athletic_swimsuit | One-Piece Cutout Athletic Swimsuit | uncommon | female | full_body | 5 | new
neoprene_rash_guard_swim_top | Neoprene Rash Guard Swim Top | uncommon | unisex | shirt | 0.8 | new
quick_dry_board_shorts_with_surf_wax_pocket | Quick-Dry Board Shorts with Surf Wax Pocket | uncommon | male | pants | 1.5 | close
sheer_crochet_beach_cover_up_sarong | Sheer Crochet Beach Cover-Up Sarong | uncommon | female | full_body | 5 | new
polarized_floating_watersports_sunglasses | Polarized Floating Watersports Sunglasses | uncommon | unisex | eyewear | 0.2 | new
waterproof_hydro_grip_surf_shorts | Waterproof Hydro-Grip Surf Shorts | rare | male | pants | 1.5 | close
uv_shielding_holographic_swimwear_set | UV-Shielding Holographic Swimwear Set | rare | female | full_body | 5 | new
full_body_thermal_scuba_wetsuit_oxygen_rig | Full-Body Thermal Scuba Wetsuit & Oxygen Rig | rare | unisex | full_body | 5 | new
resort_vip_linen_suit_shorts_shades | Resort-VIP Linen Suit Shorts & Shades | rare | male | full_body | 5 | new
gold_ring_cutout_monokini_chiffon_wrap | Gold-Ring Cutout Monokini & Chiffon Wrap | rare | female | full_body | 5 | new
motorized_underwater_scooter_harness | Motorized Underwater Scooter Harness | rare | unisex | torso_armor | 6 | new

### 16. Winter & Arctic Survival
quilted_flannel_insulated_shirt | Quilted Flannel Insulated Shirt | common | male | shirt | 0.8 | close
fuzzy_earmuffs_knit_leg_warmers | Fuzzy Earmuffs & Knit Leg Warmers | common | female | full_body | 5 | new
thick_knit_cable_sweater | Thick Knit Cable Sweater | common | unisex | shirt | 0.8 | ready
thermal_waffle_knit_long_johns | Thermal Waffle-Knit Long Johns | common | male | underwear_bottom | 0.3 | close
fleece_lined_cropped_puffer_jacket | Fleece-Lined Cropped Puffer Jacket | common | female | outer_torso | 3 | close
fleece_lined_plaid_trapper_hat_ushanka | Fleece-Lined Plaid Trapper Hat / Ushanka | common | unisex | head | 2 | new
heavy_duty_sub_zero_snowmobile_suit | Heavy-Duty Sub-Zero Snowmobile Suit | uncommon | male | full_body | 5 | close
thermal_shearling_suede_winter_boots | Thermal Shearling Suede Winter Boots | uncommon | female | footwear | 4 | close
fur_trimmed_insulated_arctic_parka | Fur-Trimmed Insulated Arctic Parka | uncommon | unisex | outer_torso | 3 | close
wool_lined_shearling_bomber_jacket | Wool-Lined Shearling Bomber Jacket | uncommon | male | outer_torso | 3 | close
quilted_belted_down_ski_suit | Quilted Belted Down Ski Suit | uncommon | female | full_body | 5 | new
waterproof_snow_bib_overalls | Waterproof Snow Bib Overalls | uncommon | unisex | outer_legs | 2.5 | close
titanium_cleat_ice_climbing_crampon_boots | Titanium-Cleat Ice-Climbing Crampon Boots | rare | male | footwear | 4 | new
sleek_alpine_recon_white_out_camo_suit | Sleek Alpine Recon White-Out Camo Suit | rare | female | full_body | 5 | new
cryo_grade_pressurized_tundra_survival_suit | Cryo-Grade Pressurized Tundra Survival Suit | rare | unisex | full_body | 5 | new
arctic_spec_heavy_fur_collared_trench_coat | Arctic-Spec Heavy Fur-Collared Trench Coat | rare | male | outer_torso | 3 | new
thermal_reflective_silver_ski_catsuit | Thermal-Reflective Silver Ski Catsuit | rare | female | full_body | 5 | new
self_heating_core_filament_parka | Self-Heating Core-Filament Parka | rare | unisex | outer_torso | 3 | new

### 17. Heavy Tactical & Black-Ops Gear
olive_drab_ripstop_combat_shirt | Olive Drab Ripstop Combat Shirt | common | male | shirt | 0.8 | ready
fitted_od_green_tactical_tank_top | Fitted OD-Green Tactical Tank Top | common | female | shirt | 0.8 | ready
faded_olive_drab_field_jacket | Faded Olive Drab Field Jacket | common | unisex | outer_torso | 3 | close
surplus_canvas_field_trousers | Surplus Canvas Field Trousers | common | male | pants | 1.5 | ready
slim_fit_cargo_recon_pants | Slim-Fit Cargo Recon Pants | common | female | pants | 1.5 | ready
woodland_camo_fatigue_pants | Woodland Camo Fatigue Pants | common | unisex | pants | 1.5 | ready
reinforced_black_ops_entry_breacher_vest | Reinforced Black-Ops Entry Breacher Vest | uncommon | male | torso_armor | 6 | close
high_mobility_recon_thigh_strap_rig | High-Mobility Recon Thigh-Strap Rig | uncommon | female | leg_armor | 2 | close
urban_digital_camo_combat_fatigues | Urban Digital-Camo Combat Fatigues | uncommon | unisex | full_body | 5 | close
heavy_kevlar_shoulder_pad_assault_harness | Heavy Kevlar Shoulder-Pad Assault Harness | uncommon | male | torso_armor | 6 | new
sleek_matte_black_zippered_recon_jacket | Sleek Matte-Black Zippered Recon Jacket | uncommon | female | outer_torso | 3 | new
ghillie_suit_leaf_mesh_sniper_poncho | Ghillie Suit Leaf-Mesh Sniper Poncho | uncommon | unisex | outer_torso | 3 | new
heavy_juggernaut_bomb_disposal_eod_suit | Heavy Juggernaut Bomb-Disposal EOD Suit | rare | male | full_body | 5 | new
night_stalker_adaptive_black_matte_stealth_suit | Night-Stalker Adaptive Black-Matte Stealth Suit | rare | female | full_body | 5 | new
active_camo_chameleon_ghillie_cloak | Active-Camo Chameleon Ghillie Cloak | rare | unisex | outer_torso | 3 | new
exo_reinforced_breacher_ballistic_armor | Exo-Reinforced Breacher Ballistic Armor | rare | male | torso_armor | 6 | new
shadow_weave_zero_noise_infiltration_suit | Shadow-Weave Zero-Noise Infiltration Suit | rare | female | full_body | 5 | new
core_powered_exo_assist_tactical_plate_carrier | Core-Powered Exo-Assist Tactical Plate Carrier | rare | unisex | torso_armor | 6 | close
