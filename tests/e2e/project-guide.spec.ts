import {test,expect,post,createProject} from './fixtures';

test('saved project design reopens, records approval and leaves implementation separate',async({page,request})=>{
  const project=await createProject(request,'Fictional screen review');
  const design={format:1,title:'Place finder',versionLabel:'v1',reviewStepId:'review',fieldLabel:'Place name',hint:'Sample places.',
    start:'found',noMatch:'empty',matches:[{value:'Lake',to:'found'}],scenarios:[{label:'Missing place',input:'Sky',to:'empty',check:'Review the missing result.'}],
    pages:[{id:'found',title:'Lake district',message:'Sample result.',actions:[]},{id:'empty',title:'No place found',message:'Try another name.',actions:[]}]};
  await post(request,'/api/projects/'+project.id+'/workflows',{clientRequestId:crypto.randomUUID(),expectedMapRevision:project.mapRevision,itemId:null,name:'Find a place',description:'Look up a sample place.',
    steps:[{id:'review',title:'Review design',purpose:'Approve this version.',kind:'decision',rules:['Show the selected place.'],errorBehavior:'Keep the draft.',position:{x:0,y:0}}],connections:[],design});
  await page.goto('/?project='+project.id);
  await page.getByRole('button',{name:'How does it work?',exact:true}).click();
  await page.getByText('Review design',{exact:true}).click();
  await expect(page.getByText('Show the selected place.',{exact:true})).toBeVisible();
  const open=async()=>page.getByRole('button',{name:'Designs',exact:true}).click();
  await open();await page.getByRole('button',{name:'Missing place',exact:true}).click();
  await expect(page.getByText('No place found',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Prepare design review'}).click();
  await page.getByRole('button',{name:'Approve this design'}).click();
  await expect(page.getByText('Design approved',{exact:true})).toBeVisible();
  await page.reload();await open();
  await expect(page.getByText('Design approved',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'History',exact:true}).click();
  await expect(page.getByText(/Saved Find a place with design v1/)).toBeVisible();
});
