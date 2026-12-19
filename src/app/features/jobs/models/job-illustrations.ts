export const JOB_ILLUSTRATIONS: Readonly<Record<string, {file: string; label: string}>> = {
  "BLOUSE": {file:"new-motifs/blouse.png",label:"Bluse"},
  "SAFARI_SHIRT": {file:"new-motifs/safari-shirt.png",label:"Safarihemd"},
  "T_SHIRT": {file:"new-motifs/t-shirt.png",label:"T-Shirt"},
  "TROUSER_SET": {file:"new-motifs/trouser-set.png",label:"Hosenensemble"},
  "SKIRT_SET": {file:"new-motifs/skirt-set.png",label:"Rockensemble"},
  "PYJAMAS": {file:"new-motifs/pyjamas.png",label:"Schlafanzug"},
  "WEDDING_DRESS": {file:"new-motifs/wedding-dress.png",label:"Brautkleid"},
  "BABY_BODYSUIT": {file:"new-motifs/baby-bodysuit.png",label:"Babybody"},
  "MOSQUITO_NET": {file:"new-motifs/mosquito-net.png",label:"Moskitonetz"},
  "BEDSPREAD": {file:"new-motifs/bedspread.png",label:"Tagesdecke"},
  "SILK_DRESS": {file:"new-motifs/silk-dress.png",label:"Seidenkleid"},
  "WASHING_DRYING": {file:"new-motifs/washing-drying.png",label:"Waschen und Trocknen"},
  "LAUNDRY_WEIGHT": {file:"new-motifs/laundry-weight.png",label:"Wäsche nach Gewicht"},

  "GENERAL": {
    "file": "general.webp",
    "label": "Allgemeines Wäschemotiv"
  },
  "IRONING": {
    "file": "ironing.webp",
    "label": "Bügeln"
  },
  "WASHING": {
    "file": "washing.webp",
    "label": "Waschen"
  },
  "DRYING": {
    "file": "drying.webp",
    "label": "Trocknen"
  },
  "FOLDING": {
    "file": "folding.webp",
    "label": "Falten"
  },
  "SUIT": {
    "file": "suit.webp",
    "label": "Anzug"
  },
  "SHIRT": {
    "file": "shirt.webp",
    "label": "Hemd"
  },
  "JACKET": {
    "file": "jacket.webp",
    "label": "Jackett"
  },
  "TIE": {
    "file": "tie.webp",
    "label": "Krawatte"
  },
  "TROUSERS": {
    "file": "trousers.webp",
    "label": "Hose"
  },
  "COAT": {
    "file": "coat.webp",
    "label": "Mantel"
  },
  "SWEATER": {
    "file": "sweater.webp",
    "label": "Pullover"
  },
  "CASUAL_WEAR": {
    "file": "casual-wear.webp",
    "label": "Polo, Shorts und Unterwäsche"
  },
  "DRESS": {
    "file": "dress.webp",
    "label": "Kleid"
  },
  "SKIRT": {
    "file": "skirt.webp",
    "label": "Rock"
  },
  "SCARF": {
    "file": "scarf.webp",
    "label": "Schal"
  },
  "TRACKSUIT": {
    "file": "tracksuit.webp",
    "label": "Trainingsanzug"
  },
  "SNEAKERS": {
    "file": "sneakers.webp",
    "label": "Sportschuhe"
  },
  "BAZIN": {
    "file": "bazin.webp",
    "label": "Bazin"
  },
  "SUPER100": {
    "file": "super100.webp",
    "label": "Super 100, Zweiteiler"
  },
  "WAX_DRESS": {
    "file": "wax-dress.webp",
    "label": "Afrikanisches Wax-Kleid"
  },
  "DJELLABA": {
    "file": "djellaba.webp",
    "label": "Djellaba"
  },
  "HEADSCARF": {
    "file": "headscarf.webp",
    "label": "Kopftuch"
  },
  "KHAMISS": {
    "file": "khamiss.webp",
    "label": "Khamiss"
  },
  "BED_LINEN": {
    "file": "bed-linen.webp",
    "label": "Bettlaken und Kissen"
  },
  "BLANKET": {
    "file": "blanket.webp",
    "label": "Decke"
  },
  "DUVET": {
    "file": "duvet.webp",
    "label": "Steppdecke"
  },
  "TOWEL": {
    "file": "towel.webp",
    "label": "Handtuch"
  },
  "BATHROBE": {
    "file": "bathrobe.webp",
    "label": "Bademantel"
  },
  "CARPET": {
    "file": "carpet.webp",
    "label": "Teppich"
  },
  "SOFA": {
    "file": "sofa.webp",
    "label": "Sofa"
  },
  "PICKUP": {
    "file": "pickup.webp",
    "label": "Abholung"
  },
  "DELIVERY": {
    "file": "delivery.webp",
    "label": "Lieferung"
  },
  "EXPRESS": {
    "file": "express.webp",
    "label": "Express"
  }
};
export function illustrationFor(key: string | null | undefined) {
  return (key && Object.hasOwn(JOB_ILLUSTRATIONS, key) ? JOB_ILLUSTRATIONS[key] : undefined) ?? JOB_ILLUSTRATIONS['GENERAL'];
}
