/* EDIT THIS FILE to change your projects, posts and About-page content. */
const SITE = { name: "Art of Kabir", year: new Date().getFullYear(), email: "kabirraodeb@gmail.com",
  youtube: "https://www.youtube.com/@alpinist3899", artstation: "https://www.artstation.com/kabirraodeb",
  linkedin: "https://www.linkedin.com/in/kabir-rao-deb/" };

const PROJECTS = [{
  slug: "interceptor-drone", title: "Interceptor Drone", year: "2026",
  thumb: "assets/images/drone-1.jpg",
  images: ["assets/images/drone-1.jpg", "assets/images/drone-2.jpg"],
  artstation: "https://www.artstation.com/javi",
  description: [
    "Behold, my first project made using Plasticity!",
    "The goal here was simple, to get comfortable with the CAD to game ready workflow and end up with something eye candy. I've always been a sucker for military hardware, so an interceptor drone felt like an unique pick due to its shapes. Two things I struggled with the most was understanding the CAD to game ready workflow and texturing. I'm really happy with the outcome.",
    "I made this during my apprenticeship under Javier, and a big thank you to him for being so patient with me. XD",
    "Got the Shahed drone model (the small drone at a distance) from @Rudy on Sketchfab"],
  software: ["Plasticity", "Moi3D", "Blender", "RizomUV", "Substance Painter", "Marmoset Toolbag"]
}];

const POSTS = [
 { slug: "three-lessons", title: "Three lessons from our last project", date: "2026-12-01",
   summary: "What went well, what didn't, and what we changed.",
   body: `<p>After every project we hold a review. Here are the three takeaways from the latest one.</p>
<h2>Share references early</h2><p>Misaligned expectations cost more than any technical problem.</p>
<h2>Review in the engine</h2><p>Screenshots hide issues that show up in real time.</p>
<h2>Keep milestones small</h2><p>Smaller handoffs make feedback faster and cheaper.</p>` },
 { slug: "production-pipeline", title: "My production pipeline, start to finish", date: "2026-11-18",
   summary: "How a project moves from first brief to final delivery.",
   body: `<p>Write your pipeline overview here.</p><h2>Brief and references</h2><p>Describe this step.</p><h2>Modelling and texturing</h2><p>Describe this step.</p><h2>Engine delivery</h2><p>Describe this step.</p>` },
 { slug: "hello-world", title: "Hello, world", date: "2026-11-02",
   summary: "Why we started this blog and what you can expect from it.",
   body: `<p>Welcome to the blog.</p><h2>Why this blog</h2><p>Explain why you started it.</p><h2>What to expect</h2><p>Describe what you will write about.</p>` }
];

const ABOUT = {
  summary: "Write a short summary about yourself here. Mention your experience, the kind of work you do and what you are best at.",
  recommendations: [
    { name: "Person Name", role: "Job title @ Company", date: "March 04, 2014", text: "Replace this with a recommendation from a colleague or client.", photo: "" },
    { name: "Second Person", role: "Job title @ Company", date: "May 12, 2015", text: "Add a second recommendation here.", photo: "" }],
  software: ["Blender", "Substance Painter", "Marmoset Toolbag", "RizomUV", "Plasticity", "Moi3D"],
  skills: ["3D Modelling", "Texturing", "High Poly Modelling", "UV Unwrapping", "Retopology", "Weapon Modelling"],
  experience: [{ title: "Job title", company: "Company name", period: "2024 - present", text: "Describe what you did in this role.", logo: "" }]
};
