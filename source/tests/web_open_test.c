/* Exercise port errors and response delivery with real sockets. */
static unsigned test_port;
#define TURBO_PORT test_port
#include "../payload/web.c"
#include <assert.h>
#include <sys/wait.h>
static void test_buffered_response(void) {
    int sockets[2];
    assert(socketpair(AF_UNIX,SOCK_STREAM,0,sockets)==0);
    int small_buffer=4096;
    assert(setsockopt(sockets[0],SOL_SOCKET,SO_SNDBUF,&small_buffer,sizeof(small_buffer))==0);
    assert(fcntl(sockets[0],F_SETFL,O_NONBLOCK)==0);

    pid_t reader=fork();
    assert(reader>=0);
    if (reader==0) {
        close(sockets[0]);
        usleep(30000);
        char response[sizeof(turbo_page)+512];
        size_t used=0;
        ssize_t n;
        while (used<sizeof(response)-1 &&
               (n=read(sockets[1],response+used,sizeof(response)-1-used))>0)
            used+=(size_t)n;
        response[used]=0;
        close(sockets[1]);
        const char *body=strstr(response,"\r\n\r\n");
        _exit(body && strcmp(body+4,turbo_page)==0 ? 0 : 1);
    }

    close(sockets[1]);
    reply(sockets[0],200,"text/html; charset=utf-8",turbo_page);
    close(sockets[0]);
    int status;
    assert(waitpid(reader,&status,0)==reader && WIFEXITED(status) && WEXITSTATUS(status)==0);
    puts("PASS: full HTML response with a small send buffer and delayed reader");
}

int main(void) {
    int blocker=socket(AF_INET,SOCK_STREAM,0);assert(blocker>=0);
    struct sockaddr_in addr={0};addr.sin_family=AF_INET;
    addr.sin_addr.s_addr=htonl(INADDR_ANY);
    assert(!bind(blocker,(struct sockaddr *)&addr,sizeof(addr)) && !listen(blocker,1));
    socklen_t len=sizeof(addr);assert(!getsockname(blocker,(struct sockaddr *)&addr,&len));
    test_port=ntohs(addr.sin_port);
    turbo_web_t w;
    assert(turbo_web_open(&w)<0 && w.fd==-1);
    assert(w.error==EADDRINUSE && !strcmp(w.error_stage,"bind port"));
    close(blocker);
    assert(turbo_web_open(&w)>=0 && !w.error);close(w.fd);
    puts("PASS: occupied web port reports bind stage and errno; startup works after port release");
    test_buffered_response();
}
