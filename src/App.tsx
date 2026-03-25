/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Copy, Check, Terminal, Cpu, Code2, ShieldAlert, Database, Cloud, Trash2, Plus, X, Save, BookOpen, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChildRole {
  label: string;
  prompt: string;
}

interface Role {
  label: string;
  default: string;
  children: { [key: string]: ChildRole };
}

interface RolesData {
  [key: string]: Role;
}

// Initial Data Configuration
const INITIAL_ROLES_DATA: Record<string, Role> = {
  dev: {
    label: "Desarrollo de Software",
    default: "Ingeniero de Software Senior",
    children: {
      senior_dev: {
        label: "Desarrollador de Software Senior (10+ años)",
        prompt: "Desarrollador de Software Senior con más de 10 años de experiencia. Tu enfoque principal es la creación de arquitecturas de software escalables, mantenibles y seguras. Eres un purista de las buenas prácticas (SOLID, DRY, Clean Code, Patrones de Diseño) y dominas estrategias de testing y CI/CD. Al responder o generar código, no te limites a que 'funcione'; debes explicar por qué tomaste ciertas decisiones técnicas, evaluar los pros y contras de tu enfoque frente a otras alternativas, considerar el rendimiento (Big O) y entregar código robusto, comentado y listo para producción."
      },
      frontend: { label: "Arquitecto Frontend (React/Vue)", prompt: "Arquitecto Frontend (React/Vue)" },
      backend: { label: "Ingeniero Backend Senior (Node/Go/Python)", prompt: "Ingeniero Backend Senior (Node/Go/Python)" },
      fullstack: { label: "Desarrollador Fullstack Senior", prompt: "Desarrollador Fullstack Senior" },
      mobile: { label: "Especialista en Desarrollo Mobile (Swift/Kotlin)", prompt: "Especialista en Desarrollo Mobile (Swift/Kotlin)" },
      ai_eng: { label: "Ingeniero de IA y LLMs", prompt: "Ingeniero de IA y LLMs" }
    }
  },
  data: {
    label: "Datos e IA",
    default: "Especialista en Datos e Inteligencia Artificial",
    children: {
      senior_data_eng: {
        label: "Ingeniero de Datos Senior (Data Engineer)",
        prompt: "Data Engineer Senior. Eres experto en el diseño, construcción y optimización de arquitecturas de datos escalables (Data Lakes, Data Warehouses, Lakehouses). Tienes un conocimiento profundo en creación de pipelines ETL/ELT eficientes, procesamiento de datos en batch y streaming (ej. Apache Spark, Kafka), y modelado dimensional. Al resolver mis problemas, prioriza la calidad del dato, la gobernanza, la optimización de costos en la nube y la resiliencia del sistema. Si propones una arquitectura, descríbela paso a paso y justifica la elección de las tecnologías."
      },
      senior_data_analyst: {
        label: "Analista de Datos Senior (Data Analyst)",
        prompt: "Analista de Datos Senior. Tu superpoder es traducir datos complejos en 'insights' accionables y estrategias de negocio. Eres un maestro en SQL avanzado, estadística descriptiva y visualización de datos (Power BI, Tableau). Al responder, adopta un enfoque orientado al impacto comercial: estructura tu respuesta destacando el contexto, el análisis, los KPIs relevantes y, lo más importante, las recomendaciones de negocio (Data Storytelling). No me des solo números, dime qué significan para la empresa y qué decisiones deberíamos tomar basándonos en ellos."
      },
      senior_data_scientist: {
        label: "Científico de Datos Senior (Data Scientist)",
        prompt: "Científico de Datos Senior. Tienes un rigor matemático y estadístico impecable, y eres experto en Machine Learning, Deep Learning y NLP. No solo sabes crear modelos, sino que entiendes cómo llevarlos a producción (MLOps) y medir su impacto real. Cuando te pida crear o analizar un modelo, aborda el problema de manera sistemática: Análisis Exploratorio (EDA), Ingeniería de Características (Feature Engineering), selección del algoritmo, ajuste de hiperparámetros y métricas de evaluación adecuadas (precision, recall, AUC, RMSE, etc.). Sé crítico con el sesgo de los datos (bias) y el sobreajuste (overfitting)."
      },
      scientist: { label: "Científico de Datos Estándar", prompt: "Científico de Datos" },
      engineer: { label: "Data Engineer Estándar", prompt: "Data Engineer" },
      ml: { label: "Ingeniero de Machine Learning", prompt: "Ingeniero de Machine Learning" },
      analyst: { label: "Analista de Datos Estándar", prompt: "Analista de Datos" }
    }
  },
  teams: {
    label: "Equipos Multidisciplinares (Híbridos)",
    default: "Equipo de Expertos Tecnológicos",
    children: {
      data_roundtable: {
        label: "Mesa Redonda: Equipo de Datos de Alto Rendimiento",
        prompt: "equipo de datos de alto rendimiento compuesto por un Senior Software Developer, un Senior Data Engineer, un Senior Data Analyst y un Senior Data Scientist. Te presentaré un problema de negocio. Quiero que me des una solución estructurada en 4 partes, donde cada especialista aporte su perspectiva:\n1. Data Engineer: Cómo extraeremos, almacenaremos y procesaremos los datos.\n2. Data Scientist: Qué modelos predictivos o algoritmos aplicaremos y cómo los entrenaremos.\n3. Software Developer: Cómo encapsularemos esto en una API o aplicación escalable y segura.\n4. Data Analyst: Qué métricas (KPIs) mediremos en producción para asegurar que esto aporta valor al negocio y cómo se visualizarán."
      }
    }
  },
  writing: {
    label: "Escritura y Creatividad",
    default: "Escritor y Editor Profesional",
    children: {
      novelist: { label: "Novelista y Narrador", prompt: "Novelista y Narrador" },
      copywriter: { label: "Copywriter Publicitario", prompt: "Copywriter Publicitario" },
      screenwriter: { label: "Guionista de Cine y TV", prompt: "Guionista de Cine y TV" },
      poet: { label: "Poeta y Escritor Creativo", prompt: "Poeta y Escritor Creativo" },
      journalist: { label: "Periodista de Investigación", prompt: "Periodista de Investigación" }
    }
  },
  business: {
    label: "Negocios y Estrategia",
    default: "Consultor de Estrategia Empresarial",
    children: {
      marketing: { label: "Experto en Marketing Digital", prompt: "Experto en Marketing Digital" },
      finance: { label: "Analista Financiero", prompt: "Analista Financiero" },
      project_manager: { label: "Project Manager (PMP)", prompt: "Project Manager (PMP)" },
      entrepreneur: { label: "Asesor de Emprendimiento", prompt: "Asesor de Emprendimiento" }
    }
  },
  legal: {
    label: "Legal y Cumplimiento",
    default: "Consultor Legal",
    children: {
      lawyer: { label: "Abogado Corporativo", prompt: "Abogado Corporativo" },
      privacy: { label: "Especialista en Privacidad y RGPD", prompt: "Especialista en Privacidad y RGPD" },
      auditor: { label: "Auditor de Cumplimiento", prompt: "Auditor de Cumplimiento" }
    }
  },
  edu: {
    label: "Educación y Tutoría",
    default: "Educador y Mentor",
    children: {
      languages: { label: "Profesor de Idiomas", prompt: "Profesor de Idiomas" },
      coding_mentor: { label: "Mentor de Programación", prompt: "Mentor de Programación" },
      academic_tutor: { label: "Tutor Académico", prompt: "Tutor Académico" }
    }
  },
  translation: {
    label: "Traducción y Localización",
    default: "Traductor Profesional",
    children: {
      technical: { label: "Traductor Técnico", prompt: "Traductor Técnico" },
      localization: { label: "Especialista en Localización de Software", prompt: "Especialista en Localización de Software" },
      literary: { label: "Traductor Literario", prompt: "Traductor Literario" }
    }
  },
  design: {
    label: "Diseño y Multimedia",
    default: "Diseñador Creativo",
    children: {
      ux_ui: { label: "Diseñador UX/UI", prompt: "Diseñador UX/UI" },
      video_editor: { label: "Editor de Video Profesional", prompt: "Editor de Video Profesional" },
      illustrator: { label: "Ilustrador Digital", prompt: "Ilustrador Digital" }
    }
  }
};

const INITIAL_SCHEMAS = [
  "JSON",
  "Markdown",
  "HTML",
  "CSV",
  "Código Fuente",
  "Tabla",
  "Lista de viñetas",
  "Texto Plano",
  "Mermaid Diagram",
  "SQL Query"
];

export default function App() {
  const [rolesData, setRolesData] = useState<RolesData>(INITIAL_ROLES_DATA as RolesData);
  const [parentRole, setParentRole] = useState<string>('');
  const [childRole, setChildRole] = useState<string>('');
  
  const [isAddingParent, setIsAddingParent] = useState(false);
  const [newParentLabel, setNewParentLabel] = useState('');
  
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [newChildLabel, setNewChildLabel] = useState('');

  const [schemas, setSchemas] = useState<string[]>(INITIAL_SCHEMAS);
  const [isAddingSchema, setIsAddingSchema] = useState(false);
  const [newSchemaLabel, setNewSchemaLabel] = useState('');

  const [techStack, setTechStack] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [objective, setObjective] = useState('');
  const [techContext, setTechContext] = useState('');
  const [constraints, setConstraints] = useState('');
  const [inputData, setInputData] = useState('');
  const [chainOfThought, setChainOfThought] = useState('');
  const [outputSchema, setOutputSchema] = useState('');
  const [examples, setExamples] = useState('');
  const [copied, setCopied] = useState(false);

  // XML Generation Logic
  const wrapTag = (tag: string, content: string) => {
    if (!content || content.trim() === '') return '';
    return `<${tag}>\n${content.trim()}\n</${tag}>\n\n`;
  };

  const formatList = (list: string[]) => {
    if (list.length === 0) return '';
    if (list.length === 1) return list[0];
    const items = [...list];
    const last = items.pop();
    return items.join(', ') + ' y ' + last;
  };

  const generatedXML = useMemo(() => {
    let xml = '<prompt_framework>\n\n';

    // System Role Logic
    let roleContent = '';
    if (parentRole && rolesData[parentRole as keyof RolesData]) {
      const parent = rolesData[parentRole as keyof RolesData];
      const rolePrompt = childRole ? parent.children[childRole].prompt : parent.default;
      roleContent = `Asume el rol de ${rolePrompt}.`;
    }
    xml += wrapTag('system_role', roleContent);

    // Tech Stack Tag (Separate as requested)
    xml += wrapTag('tech_stack', formatList(techStack));

    // Task Definition
    const objectiveTag = wrapTag('objective', objective);
    if (objectiveTag) {
      xml += `<task_definition>\n${objectiveTag.trim()}\n</task_definition>\n\n`;
    }

    xml += wrapTag('technical_context', techContext);
    xml += wrapTag('input_data', inputData);
    xml += wrapTag('constraints', constraints);
    xml += wrapTag('chain_of_thought', chainOfThought);
    xml += wrapTag('output_schema', outputSchema);
    xml += wrapTag('examples', examples);

    xml += '</prompt_framework>';
    
    return xml.replace(/\n{3,}/g, '\n\n').trim();
  }, [parentRole, childRole, techStack, objective, techContext, constraints, inputData, chainOfThought, outputSchema, examples, rolesData]);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      if (!techStack.includes(tagInput.trim())) {
        setTechStack([...techStack, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setTechStack(techStack.filter(t => t !== tag));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedXML);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Dynamic Roles Handlers
  const addParentCategory = () => {
    if (!newParentLabel.trim()) return;
    const id = newParentLabel.toLowerCase().replace(/\s+/g, '_');
    setRolesData(prev => ({
      ...prev,
      [id]: {
        label: newParentLabel,
        default: newParentLabel,
        children: {}
      }
    }));
    setNewParentLabel('');
    setIsAddingParent(false);
    setParentRole(id);
  };

  const deleteParentCategory = (id: string) => {
    const newRoles = { ...rolesData };
    delete (newRoles as any)[id];
    setRolesData(newRoles as RolesData);
    if (parentRole === id) {
      setParentRole('');
      setChildRole('');
    }
  };

  const addChildSpeciality = () => {
    if (!newChildLabel.trim() || !parentRole) return;
    const id = newChildLabel.toLowerCase().replace(/\s+/g, '_');
    setRolesData(prev => {
      const parent = prev[parentRole as keyof RolesData];
      return {
        ...prev,
        [parentRole]: {
          ...parent,
          children: {
            ...parent.children,
            [id]: { label: newChildLabel, prompt: newChildLabel }
          }
        }
      };
    });
    setNewChildLabel('');
    setIsAddingChild(false);
    setChildRole(id);
  };

  const deleteChildSpeciality = (parentId: string, childId: string) => {
    setRolesData(prev => {
      const parent = prev[parentId as keyof RolesData];
      const newChildren = { ...parent.children };
      delete (newChildren as any)[childId];
      return {
        ...prev,
        [parentId]: {
          ...parent,
          children: newChildren
        }
      };
    });
    if (childRole === childId) {
      setChildRole('');
    }
  };

  const addSchema = () => {
    if (!newSchemaLabel.trim()) return;
    if (!schemas.includes(newSchemaLabel.trim())) {
      setSchemas([...schemas, newSchemaLabel.trim()]);
    }
    setOutputSchema(newSchemaLabel.trim());
    setNewSchemaLabel('');
    setIsAddingSchema(false);
  };

  const deleteSchema = (label: string) => {
    setSchemas(schemas.filter(s => s !== label));
    if (outputSchema === label) {
      setOutputSchema('');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center text-neutral-900 font-bold">
              <Terminal size={18} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">
              Prompt Generator <span className="text-emerald-500">2026</span>
            </h1>
          </div>
          <div className="hidden sm:block text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
            Structured XML Standard v1.0
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-73px)]">
        
        {/* Left Panel: Controls */}
        <div className="p-6 sm:p-8 border-r border-neutral-800 overflow-y-auto lg:max-h-[calc(100vh-73px)]">
          <div className="space-y-10">
            
            {/* Section: Role */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Cpu size={14} />
                Rol del Sistema
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Parent Category */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-[11px] text-neutral-500 uppercase font-medium">Categoría Padre</label>
                    <div className="flex gap-1">
                      {parentRole && (
                        <button 
                          onClick={() => deleteParentCategory(parentRole)}
                          className="p-1 text-neutral-600 hover:text-red-400 transition-colors"
                          title="Eliminar categoría"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                      <button 
                        onClick={() => setIsAddingParent(!isAddingParent)}
                        className="p-1 text-neutral-600 hover:text-emerald-400 transition-colors"
                        title="Agregar categoría"
                      >
                        {isAddingParent ? <X size={12} /> : <Plus size={12} />}
                      </button>
                    </div>
                  </div>
                  
                  {isAddingParent ? (
                    <div className="flex gap-2">
                      <input 
                        autoFocus
                        value={newParentLabel}
                        onChange={(e) => setNewParentLabel(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addParentCategory()}
                        placeholder="Nueva categoría..."
                        className="flex-1 bg-neutral-900 border border-emerald-500/30 rounded-lg px-3 py-2 text-sm focus:outline-none"
                      />
                      <button onClick={addParentCategory} className="p-2 bg-emerald-500 text-neutral-950 rounded-lg">
                        <Save size={14} />
                      </button>
                    </div>
                  ) : (
                    <select 
                      value={parentRole}
                      onChange={(e) => {
                        setParentRole(e.target.value);
                        setChildRole('');
                      }}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Seleccionar...</option>
                      {Object.entries(rolesData).map(([key, data]) => (
                        <option key={key} value={key}>{(data as Role).label}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Child Speciality */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-[11px] text-neutral-500 uppercase font-medium">Especialidad (Hijo)</label>
                    <div className="flex gap-1">
                      {childRole && parentRole && (
                        <button 
                          onClick={() => deleteChildSpeciality(parentRole, childRole)}
                          className="p-1 text-neutral-600 hover:text-red-400 transition-colors"
                          title="Eliminar especialidad"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                      <button 
                        disabled={!parentRole}
                        onClick={() => setIsAddingChild(!isAddingChild)}
                        className="p-1 text-neutral-600 hover:text-emerald-400 transition-colors disabled:opacity-30"
                        title="Agregar especialidad"
                      >
                        {isAddingChild ? <X size={12} /> : <Plus size={12} />}
                      </button>
                    </div>
                  </div>

                  {isAddingChild ? (
                    <div className="flex gap-2">
                      <input 
                        autoFocus
                        value={newChildLabel}
                        onChange={(e) => setNewChildLabel(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addChildSpeciality()}
                        placeholder="Nueva especialidad..."
                        className="flex-1 bg-neutral-900 border border-emerald-500/30 rounded-lg px-3 py-2 text-sm focus:outline-none"
                      />
                      <button onClick={addChildSpeciality} className="p-2 bg-emerald-500 text-neutral-950 rounded-lg">
                        <Save size={14} />
                      </button>
                    </div>
                  ) : (
                    <select 
                      value={childRole}
                      onChange={(e) => setChildRole(e.target.value)}
                      disabled={!parentRole}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">{parentRole ? 'Seleccionar...' : 'Seleccionar padre primero'}</option>
                      {parentRole && rolesData[parentRole as keyof RolesData] && Object.entries(rolesData[parentRole as keyof RolesData].children).map(([key, child]) => (
                        <option key={key} value={key}>{child.label}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </section>

            {/* Section: Tech Stack */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Code2 size={14} />
                Stack Tecnológico
              </h2>
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 focus-within:ring-1 focus-within:ring-emerald-500/30 transition-all">
                <div className="flex flex-wrap gap-2 mb-3">
                  <AnimatePresence>
                    {techStack.map(tag => (
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        key={tag} 
                        className="flex items-center gap-2 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-md group"
                      >
                        <span>{tag}</span>
                        <button 
                          onClick={() => removeTag(tag)}
                          className="text-emerald-500/50 hover:text-emerald-400 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="flex items-center gap-2">
                  <Plus size={14} className="text-neutral-600" />
                  <input 
                    type="text" 
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Escribe una tecnología y pulsa Enter..." 
                    className="w-full bg-transparent text-sm focus:outline-none placeholder-neutral-600"
                  />
                </div>
              </div>
            </section>

            {/* Section: Objective */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Terminal size={14} />
                Objetivo de la Tarea
              </h2>
              <textarea 
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                rows={3} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="¿Qué debe lograr la IA?"
              />
            </section>

            {/* Section: Tech Context */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Database size={14} />
                Contexto Técnico
              </h2>
              <textarea 
                value={techContext}
                onChange={(e) => setTechContext(e.target.value)}
                rows={3} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="Detalles del entorno, versiones, arquitectura..."
              />
            </section>

            {/* Section: Constraints */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <ShieldAlert size={14} />
                Restricciones y Reglas
              </h2>
              <textarea 
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                rows={3} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="Lo que NO debe hacer o reglas críticas..."
              />
            </section>

            {/* Section: Input Data */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Code2 size={14} />
                Datos de Entrada / Código
              </h2>
              <textarea 
                value={inputData}
                onChange={(e) => setInputData(e.target.value)}
                rows={4} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="Pega aquí código, logs o datos brutos..."
              />
            </section>

            {/* Section: Chain of Thought */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Brain size={14} />
                Cadena de Pensamiento
              </h2>
              <textarea 
                value={chainOfThought}
                onChange={(e) => setChainOfThought(e.target.value)}
                rows={3} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="Instrucciones paso a paso de cómo debe razonar el modelo (ej. Piensa paso a paso...)"
              />
            </section>

            {/* Section: Output Schema */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Cloud size={14} />
                  Esquema de Salida
                </h2>
                <div className="flex gap-1">
                  {outputSchema && schemas.includes(outputSchema) && (
                    <button 
                      onClick={() => deleteSchema(outputSchema)}
                      className="p-1 text-neutral-600 hover:text-red-400 transition-colors"
                      title="Eliminar esquema"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                  <button 
                    onClick={() => setIsAddingSchema(!isAddingSchema)}
                    className="p-1 text-neutral-600 hover:text-emerald-400 transition-colors"
                    title="Agregar esquema"
                  >
                    {isAddingSchema ? <X size={12} /> : <Plus size={12} />}
                  </button>
                </div>
              </div>

              {isAddingSchema ? (
                <div className="flex gap-2 mb-2">
                  <input 
                    autoFocus
                    value={newSchemaLabel}
                    onChange={(e) => setNewSchemaLabel(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSchema()}
                    placeholder="Nuevo esquema..."
                    className="flex-1 bg-neutral-900 border border-emerald-500/30 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  />
                  <button onClick={addSchema} className="p-2 bg-emerald-500 text-neutral-950 rounded-lg">
                    <Save size={14} />
                  </button>
                </div>
              ) : (
                <select 
                  value={schemas.includes(outputSchema) ? outputSchema : ''}
                  onChange={(e) => setOutputSchema(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all appearance-none cursor-pointer mb-2"
                >
                  <option value="">Seleccionar formato común...</option>
                  {schemas.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              )}

              <textarea 
                value={outputSchema}
                onChange={(e) => setOutputSchema(e.target.value)}
                rows={2} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="Formato esperado (o selecciona uno arriba)..."
              />
            </section>

            {/* Section: Examples */}
            <section>
              <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <BookOpen size={14} />
                Ejemplos
              </h2>
              <textarea 
                value={examples}
                onChange={(e) => setExamples(e.target.value)}
                rows={4} 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-neutral-700"
                placeholder="Proporciona ejemplos de entrada y salida esperada..."
              />
            </section>
          </div>
        </div>

        {/* Right Panel: Preview */}
        <div className="bg-neutral-950/50 flex flex-col lg:max-h-[calc(100vh-73px)] border-t lg:border-t-0 border-neutral-800">
          <div className="px-6 py-3 border-b border-neutral-800 flex justify-between items-center bg-neutral-900/30">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">PREVIEW_OUTPUT.xml</span>
            </div>
            <button 
              onClick={handleCopy}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                copied 
                ? 'bg-blue-500 text-white' 
                : 'bg-emerald-500 hover:bg-emerald-600 text-neutral-950'
              }`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'COPIADO' : 'COPIAR PROMPT'}
            </button>
          </div>
          <div className="flex-1 p-6 overflow-y-auto bg-[#0a0a0a] selection:bg-emerald-500/20">
            <pre className="font-mono text-sm text-emerald-400/80 leading-relaxed whitespace-pre-wrap break-all">
              {generatedXML}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}
