import React, { useState, useEffect } from 'react';
import {
    Search,
    Activity,
    FlaskConical,
    Droplet,
    Bug,
    Zap,
    Worm,
    Thermometer,
    Target,
    ShieldCheck,
    FileText,
    Book,
    Bone,
    HeartPulse,
    Droplets,
    X,
    ArrowLeft,
    ArrowRight
} from 'lucide-react';

const panelIcons = {
    Chemistry: FlaskConical,
    Hematology: Activity,
    Endocrine: Thermometer,
    Rheumatoid: Bone,
    Cardiac: HeartPulse,
    Infectious: Worm,
    'Auto Immune': ShieldCheck,
    Semen: Droplets,
    Serology: FileText,
    Urine: Droplet,
    Special: Book,
    'Body Fluid': Droplet,
    Stool: Bug,
    Microbiology: Zap,
};

const InvestigationStep = ({ investigationData, onChange }) => {
    const safeData = investigationData || {
        labTests: [],
        notes: '',
        images: []
    };

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedInvestigations, setSelectedInvestigations] = useState(safeData.labTests);
    const [notes, setNotes] = useState(safeData.notes);
    const [images, setImages] = useState(safeData.images);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [lightboxIndex, setLightboxIndex] = useState(null);

    const investigationPanels = {
        Chemistry: {
            'Liver Function Test': ['Bilirubin (T / D / Indirect)', 'T. Protein', 'Albumin', 'Alb/Glob Ratio', 'Alk. Phosphates', 'ALT (GPT)', 'AST (GOT)', 'GGT', 'Amylase', 'Lipase'],
            'Kidney Function Test': ['Na', 'K', 'Cl', 'P (Phosphorus)', 'Urea', 'Creatinine'],
            'Diabetes': ['Lipid Profile', 'FBS', 'RBS', 'Tri Glycerides', 'Cholesterol', 'HbA1c', 'C Peptide', 'Insulin Level'],
        },
        Hematology: {
            General: ['CBC', 'CBP (With Blood Film)', 'ESR', 'Retic. Count', 'Blood Film for Malaria', 'G6PD Enzyme', 'Blood Group', 'Cross Match', 'Iron / TIBC', 'Ferritin', 'Folic Acid (Folate)', 'Vit. B12', 'Coombs (Direct)', 'Coombs (Indirect)', 'Bleeding Time', 'Clotting Time', 'PT (Prothrombin Time)', 'APTT', 'FDP', 'Fibrinogen', 'D-Dimer', 'Protein C', 'Protein S', 'VW Factor', 'Anti Thrombin III'],
        },
        Endocrine: {
            Thyroid: ['T3', 'T4', 'TSH', 'FT3', 'FT4', 'Anti TPO', 'Anti TG', 'PTH'],
            Fertility: ['E2', 'FSH', 'LH', 'Prolactin', 'Progesterone', 'Testosterone', 'Free Testosterone'],
            'Tumor Markers': ['TSPA', 'FPSA', 'CEA', 'PSA', 'CA 15-3', 'CA 19-9', 'CA 125', 'B2 Microglobulin', 'AFP', 'HCG'],
            Others: ['Cortisol 8:00 AM / 4:00 PM', 'ACTH 8:00 AM / 4:00 PM', 'IgG', 'IgA', 'IgM', 'IgE', 'IgM', 'DHEA'],
        },
        Rheumatoid: {
            General: ['Uric Acid', 'ESR', 'C RP', 'ASO', 'RF (Rheumatoid Factor)', 'ANA', 'Brucella Agglutination Test', 'Brucella 2ME Test', 'Anti CCP', 'HLA', 'Lapus Anticoagulant'],
            Others: ['Lactate', 'Zinc', 'Copper', 'Ionized Calcium', 'Ammonia'],
        },
        Cardiac: {
            General: ['CPK', 'LDH', 'GOT', 'CK MB', 'Troponin I / T', 'D-Dimer', 'NT proBNP', 'High Sensative CRP', 'Myoglobin', 'Galectin 3', 'Diagoxin Level', 'Procalcitonin PCT'],
            'Bone Function Test': ['Ca', 'Mg', 'P. Phosphorus', 'Alkaline Phos. Total', 'Alk. Phosph Isoenzyme', 'Vit D3', 'Procalcitonin PCT'],
        },
        Infectious: {
            'Virology For Operation': ['(HIV, HCV, HBV)', 'HIV P24', 'HBsAg', 'Anti HBs', 'HBc IgM', 'Anti HBe', 'HAV IgM', 'HCV', 'Anti HIV (1 & 2)'],
            Torch: ['CMV IgG', 'CMV IgM', 'RUB IgG', 'RUB IgM', 'Toxo IgG', 'Toxo IgM'],
            'Antigen Detection': ['C. Difficile Toxin A&B', 'Chlamydia', 'Rotavirus', 'Lyme IgG', 'Lyme IgM', 'Measles IgG', 'Mumps IgG', 'Varicella Zoster IgG', 'H. Pylori IgG'],
        },
        'Auto Immune': {
            General: ['ANA', 'Anti DNA', 'Anti CCP', 'ASMA', 'AMA', 'Anti Cardiolipin IgG', 'Anti Cardiolpin IgM', 'Anti Phospho Lipid IgG', 'Anti Phospho Lipid IgM', 'Anti Sperm AB', 'Anti Ganglioside IgG', 'Anti Ganglioside IgM'],
        },
        Semen: {
            General: ['General Semen Analysis', 'Semen Culture'],
        },
        Serology: {
            General: ['ASO', 'C RP', 'RF (Latex Test)', 'Widal Test', 'Brucella Test', '2ME Test', 'VDRL', 'TPHA', 'Malaria Test', 'H.Pylori In Blood', 'Tuberculosis Test'],
        },
        Urine: {
            General: ['Albumin / Creatinine Ratio', 'Two Glass Urine Test', 'G.U.E', 'Bence Jones Protein', '24 Hour Urine Creatinine', '24 Hour Urine UREA', '24 Hour Urine Protein', 'Micro Albumin In Urine', 'Urine Sample For Albumin'],
        },
        Special: {
            General: ['Stone Analysis', 'Pap Smear', 'Fungal Scrap'],
        },
        'Body Fluid': {
            'C.S.F General': ['Cells', 'Protein', 'Sugar', 'C.S.F. Culture', 'C.S.F. Crytology'],
            'Pleural Fluid': ['Cells', 'Protein', 'Sugar', 'Pleural Fluid Culture', 'Pleural Fluid Crytology'],
            'Peritoneal / Synovial': ['Cells', 'Protein', 'Sugar', 'Peritoneal/Synovial Fluid Culture', 'Peritoneal/Synovial Fluid Crytology'],
            'Ascitic Fluid': ['Cells', 'Protein', 'Sugar', 'Ascitic Fluid Culture', 'Ascitic Fluid Crytology'],
        },
        Stool: {
            General: ['G.Stool Exam', 'Stool Culture', 'Rota Virus', 'Adeno Virus', 'Occult Blood', 'H. Pylori'],
        },
        Microbiology: {
            General: ['Stool Culture', 'Blood Culture', 'Wound Culture', 'Vaginal Discharge', 'Urethral Discharge', 'Urine Culture'],
        },
    };

    const handleInvestigationToggle = (testName) => {
        const updated = selectedInvestigations.includes(testName)
            ? selectedInvestigations.filter((t) => t !== testName)
            : [...selectedInvestigations, testName];

        setSelectedInvestigations(updated);
        onChange({ labTests: updated, notes, images });
    };

    const handleNotesChange = (e) => {
        const newNotes = e.target.value;
        setNotes(newNotes);
        onChange({ labTests: selectedInvestigations, notes: newNotes, images });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            const newImages = [...images, ...files];
            setImages(newImages);
            onChange({ labTests: selectedInvestigations, notes, images: newImages });
        }
    };

    const removeImage = (index) => {
        const newImages = images.filter((_, i) => i !== index);
        setImages(newImages);
        onChange({ labTests: selectedInvestigations, notes, images: newImages });
    };

    useEffect(() => {
        const previews = images.map((image) => {
            if (image instanceof File) return URL.createObjectURL(image);
            if (typeof image === 'string' && !image.startsWith('http')) return `http://localhost:5000${image}`;
            return image;
        });

        setImagePreviews(previews);

        return () => {
            previews.forEach((preview) => {
                if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
            });
        };
    }, [images]);

    const filteredPanels = Object.entries(investigationPanels)
        .map(([panel, subSections]) => {
            const panelMatches = panel.toLowerCase().includes(searchQuery.toLowerCase());
            const filteredSubSections = Object.entries(subSections).map(([subName, tests]) => {
                const subNameMatches = subName.toLowerCase().includes(searchQuery.toLowerCase());
                const filteredTests = subNameMatches || panelMatches
                    ? tests
                    : tests.filter((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
                return [subName, filteredTests];
            }).filter(([_, tests]) => tests.length > 0);
            return [panel, filteredSubSections];
        })
        .filter(([_, subSections]) => subSections.length > 0);

    return (
        <div className="space-y-6">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Search test or panel..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-md px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200 ease-in-out"
                />
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                    <Search />
                </span>
            </div>

            {filteredPanels.map(([panel, subSections]) => {
                const Icon = panelIcons[panel];
                return (
                    <div key={panel} className="border-1 rounded-md border-gray-200 p-4">
                        <h3 className="font-semibold text-lg mb-4 text-gray-800 flex items-center space-x-2">
                            {Icon && <Icon className="w-5 h-5 text-blue-600" />}
                            <span>{panel}</span>
                        </h3>

                        {subSections.map(([subName, tests]) => (
                            <div key={subName} className="mb-4 pl-2">
                                <h4 className="text-md font-medium text-gray-700 mb-2">{subName}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {tests.map((test) => (
                                        <label key={test} className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedInvestigations.includes(test)}
                                                onChange={() => handleInvestigationToggle(test)}
                                                className="accent-blue-600"
                                            />
                                            <span className="text-sm text-gray-700">{test}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                );
            })}

            <div>
                <label className="block text-sm font-medium text-gray-700 mt-4">Other Requests by Doctor</label>
                <textarea
                    value={notes}
                    onChange={handleNotesChange}
                    placeholder="Enter any additional requests or notes..."
                    className="mt-1 block w-full border-2 border-gray-200 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200 ease-in-out"
                    rows="4"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mt-4">Upload Investigation Files (optional)</label>
                <input
                    type="file"
                    accept="image/*"
                    name="photos"
                    multiple
                    onChange={handleImageChange}
                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0 file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />

                <div className="mt-4 flex flex-wrap gap-2">
                    {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                            <img
                                src={preview}
                                alt={`Preview ${index}`}
                                className="w-24 h-24 object-cover rounded-md border border-gray-200 cursor-pointer"
                                onClick={() => setLightboxIndex(index)}
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Lightbox Viewer */}
            {lightboxIndex !== null && (
                <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center">
                    <button onClick={() => setLightboxIndex(null)} className="absolute top-5 right-5 text-white text-xl z-10">
                        <X className="w-6 h-6" />
                    </button>
                    <button
                        onClick={() => setLightboxIndex((lightboxIndex - 1 + imagePreviews.length) % imagePreviews.length)}
                        className="absolute left-5 text-white z-10 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-80"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <img
                        src={imagePreviews[lightboxIndex]}
                        alt={`Image ${lightboxIndex}`}
                        className="max-w-full max-h-[80vh] rounded shadow-lg"
                    />
                    <button
                        onClick={() => setLightboxIndex((lightboxIndex + 1) % imagePreviews.length)}
                        className="absolute right-5 text-white z-10 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-80"
                    >
                        <ArrowRight className="w-6 h-6" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default InvestigationStep;
