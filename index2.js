const http=require('http');
const fs=require('fs');
const path=require('path');
const { json } = require('stream/consumers');
const server=http.createServer((req,res)=>{
    // console.log("client request come");
    // res.end("Hello");
    const {url,method}=req;
    console.log("url =", url);
    console.log("method =", method);

    function myfunc(endPath){
        fs.readFile(path.join(__dirname,endPath),(err,file)=>{
            if(err){
                return res.end("<h1>server side error</h1>")
            }else{
                return res.end(file);
            }
        })
    }
    if(url == "/favicon.ico") return;

    if(method=='GET')
    {
        switch(url)
        {
            case '/':
            case '/home':myfunc("htmlfiles/home.html");
            break;

            case '/home/css':myfunc('htmlfiles/css/style.css')
            break;

            case '/home/js': myfunc('htmlfiles/js/home.js')
            break;
            case '/about': myfunc('htmlfiles/about.html')
            break;
            case '/signup': myfunc('htmlfiles/signup.html')
            break;
            case'/login': myfunc('htmlfiles/login.html')
            break;

            case'/update': myfunc('htmlfiles/update.html')
            break;
            case"/delete": myfunc('htmlfiles/delete.html')
            break;
            default:
                res.end("<h1>404 page not found</h1>")
        }
    }else if(method === 'POST'){
        switch(url)
        {
            case'/signup': req.on('data',(userdetails)=>{
                
                const user=JSON.parse(userdetails.toString());

                if(!user.email || !user.name|| !user.age||!user.password)
                {
                    return res.end(JSON.stringify({message:"all fields are mandatory"}));

                }
                console.log(user);

                const userArr=JSON.parse(fs.readFileSync(path.join(__dirname,'/user.json'),'utf-8'));
                
                const isUser=userArr.find((ele)=>
                    ele.email==user.email
                );
                if(isUser)
                {
                    return res.end(JSON.stringify({message:'user with this email already exist'}));
                }
                userArr.push(user);
                 fs.writeFileSync(path.join(__dirname,'user.json'),JSON.stringify(userArr));
                return res.end(JSON.stringify({message:"user details recivied in backend"}));

                
             
            })
            break;

           case '/login': req.on('data', (userDetails) => {
                let user = JSON.parse(userDetails.toString())
                fs.readFile(path.join(__dirname, 'user.json'), 'utf-8', (error, file) => {

                    if (error) {
                        return res.end(JSON.stringify({ message: 'Server side error' }))
                    }

                    let usersArr = JSON.parse(file)
                    const isUser = usersArr.find((u) => u.email === user.email);

                    if (!isUser) {
                        return res.end(JSON.stringify({ message: 'Invalid Email' }))
                    }

                    if (isUser.password !== user.password) {
                        return res.end(JSON.stringify({ message: 'Invalid Password' }))
                    }

                    return res.end(JSON.stringify({ message: 'user login successfully' }));

                })

                console.log(user);
            })
                break;
              


           
            default: console.log("404 not found");
                
        }
    }

    else if(method==="DELETE")
    {
        if(url==='/delete')
        {
            req.on('data',(userData)=>{
                const user=JSON.parse(userData.toString());
                
                fs.readFile(path.join(__dirname,'user.json'),'utf-8',(err,file)=>{
                    if(err)
                    {
                        return res.end(JSON.parse({message:"error "}));
                    }
                    
                    else{

                   
                    let userArr=JSON.parse(file);

                    let isArr=userArr.find((u) => u.email===user.email);

                     
                             
                           
                        

                         if(!isArr)
                         {
                            return res.end(JSON.stringify({message:"email doesn't match"}));
                         }

                         else if(isArr.password!==user.password)
                         {
                            return res.end(JSON.stringify({message:"password doesn't found"}));
                         }


                         userArr=userArr.filter((u)=>u.email!=user.email);

                         fs.writeFile(path.join(__dirname,'user.json'),JSON.stringify(userArr),(err,file)=>{
                            if(err)
                            {
                                return res.end(JSON.stringify({message:"error"}))
                            }
                            else{
                                return res.end(JSON.stringify({message:"Account Deleted sucessfully"}))
                            }

                            
                         })
                        
                     }
                })

            })
        }
        else{
            return res.end(JSON.stringify({message:"404 not found"}))
        }
    }
   
    else if(method==="PUT")
    {
        switch(url)
        {
            case'/update': req.on('data',(userDetail)=>{
                const user=JSON.parse(userDetail.toString());

                if(!user.email||!user.password||!user.newPassword)
                {
                   console.log("empty");
                }

                fs.readFile(path.join(__dirname,'user.json'),'utf-8',(err,file)=>{
                     if(err)
                     {
                        return res.end(json.stringify({message:"server side error"}));
                     }

                  const  usersArr=JSON.parse(file);
                  
                  let isArr=usersArr.find((u) => u.email === user.email);

                  if(!isArr)
                  {
                    return res.end(JSON.stringify({message:"email not matcehd"}));
                  }

                  else if(isArr.password!=user.password)
                  {
                    return res.end(JSON.stringify({message:"password doesn't matched"}));
                  }
                   
                  isArr.password=user.newPassword;

                  fs.writeFileSync(path.join(__dirname,'user.json'),JSON.stringify(usersArr));

                   return res.end(JSON.stringify({message:"password updated sucessfully"}));

                })
            })

            default: console.log("404 not found");
        }
    }
 

})

server.listen('4000','localhost', ()=>{
    console.log("Server started http://localhost:4000");
})