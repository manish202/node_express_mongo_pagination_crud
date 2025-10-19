import express from 'express';
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
const app = express();
app.listen(3000, () => console.log('server is running'));
app.set('view engine', 'ejs');
app.use(express.urlencoded({extended:true}));
mongoose.connect('mongodb://127.0.0.1:27017/contacts-crud')
.then(() => console.log("Database Connected."));

const contactSchema = new mongoose.Schema({
  first_name: String, last_name: String, email: String,
  phone: String, address: String
});
contactSchema.plugin(mongoosePaginate);
const Contact = mongoose.model("Contact", contactSchema);



app.get('/', async (req,res) => {
  try{
    const { page = 1, limit = 4} = req.query;
    const options = { page : parseInt(page), limit : parseInt(limit) }
    const result =  await Contact.paginate({}, options);
    res.render('home', {
        totalDocs: result.totalDocs,
        limit: result.limit,
        totalPages: result.totalPages,
        currentPage: result.page,
        counter: result.pagingCounter,
        hasPrevPage: result.hasPrevPage,
        hasNextPage: result.hasNextPage,
        prevPage: result.prevPage,
        nextPage: result.nextPage,
        contacts: result.docs
     });
  }catch(error){
    res.status(500).render('500',{message: error.message});
  }
});
app.get('/add-contact', (req,res) => res.render('add-contact'));
app.post('/add-contact', async (req,res) => {
    try{
      await Contact.create(req.body);
      res.redirect("/");
    }catch(error){
      res.status(500).render('500',{message: error});
    }
});

app.get('/show-contact/:id', async (req,res) => {
  if(!mongoose.Types.ObjectId.isValid(req.params.id)){
    res.status(404).render('404', { message: "Invalid Id"});
  }
  try{
    const contact = await Contact.findById( req.params.id );
    if(!contact) return res.status(404).render('404', { message: "Contact not found."});
    res.render('show-contact', { contact });
  }catch(error){
    res.status(500).render('500',{message: error.message});
  }
});
app.get('/update-contact/:id', async (req, res) => {
  if(!mongoose.Types.ObjectId.isValid(req.params.id)){
    res.status(404).render('404', { message: "Invalid Id"});
  }
  try{
    const contact = await Contact.findById( req.params.id );
    if(!contact) return res.status(404).render('404', { message: "Contact not found."});
    res.render('update-contact', { contact });
  }catch(error){
    res.status(500).render('500',{message: error.message});
  }
});
app.post('/update-contact/:id', async (req, res) => {
  if(!mongoose.Types.ObjectId.isValid(req.params.id)){
    res.status(404).render('404', { message: "Invalid Id"})
  }
  try{
   const contact = await Contact.findByIdAndUpdate( req.params.id , req.body);
    if(!contact) return res.status(404).render('404', { message: "Contact not found."});
    res.redirect("/");
  }catch(error){
    res.status(500).render('500',{message: error.message});
  }
});
app.get('/delete-contact/:id', async (req, res) => {
  if(!mongoose.Types.ObjectId.isValid(req.params.id)){
    res.status(404).render('404', { message: "Invalid Id"})
  }
  try{
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if(!contact) return res.status(404).render('404', { message: "Contact not found."});
    res.redirect("/");
  }catch(error){
    res.status(500).render('500',{message: error.message});
  }
});
app.use((req,res) => res.render('404', {message: null}));
app.use((err,req,res,next) => res.render('500', {message: err.message}));